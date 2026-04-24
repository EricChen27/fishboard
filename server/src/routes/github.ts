import { Router } from "express";
import axios from "axios";
import { z } from "zod";
import User from "../models/User.js";
import { auth, type AuthedRequest } from "../middleware/auth.js";

const router = Router();

router.put("/token", auth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = z
      .object({ token: z.string().trim().min(10).max(200) })
      .safeParse(req.body);
    if (!parsed.success) return next({ status: 400, message: "Invalid token" });
    await User.findByIdAndUpdate(req.userId, {
      githubToken: parsed.data.token,
    });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.delete("/token", auth, async (req: AuthedRequest, res, next) => {
  try {
    await User.findByIdAndUpdate(req.userId, { githubToken: "" });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export async function fetchGithubFor(token: string) {
  const headers = {
    Authorization: `Bearer ${token}`,
    "User-Agent": "vue-linktree",
  };
  const me = await axios.get("https://api.github.com/user", { headers });
  const events = await axios.get(
    `https://api.github.com/users/${me.data.login}/events/public`,
    { headers, params: { per_page: 30 } }
  );
  const commits = events.data
    .filter((e: any) => e.type === "PushEvent")
    .flatMap((e: any) =>
      (e.payload.commits || []).map((c: any) => ({
        repo: e.repo.name.split("/")[1],
        message: c.message.split("\n")[0],
        time: e.created_at,
        hash: c.sha.slice(0, 6),
      }))
    )
    .slice(0, 5);
  return {
    user: { login: me.data.login, avatar: me.data.avatar_url },
    stats: {
      followers: me.data.followers,
      public_repos: me.data.public_repos,
    },
    commits,
  };
}

router.get("/activity", auth, async (req: AuthedRequest, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user?.githubToken)
      return next({ status: 400, message: "Add a GitHub token in Settings" });
    const data = await fetchGithubFor(user.githubToken);
    res.json(data);
  } catch (e: any) {
    next({
      status: e.response?.status || 500,
      message: e.response?.data?.message || e.message,
    });
  }
});

export default router;
