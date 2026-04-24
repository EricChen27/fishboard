import { Router } from "express";
import User from "../models/User.js";
import Link from "../models/Link.js";
import { fetchGithubFor } from "./github.js";

const router = Router();

router.get("/:username", async (req, res, next) => {
  try {
    const username = req.params.username.toLowerCase();
    const user = await User.findOne({ username }).select(
      "username displayName bio githubToken"
    );
    if (!user) return next({ status: 404, message: "Profile not found" });
    const links = await Link.find({ user: user._id }).sort({
      order: 1,
      createdAt: 1,
    });

    let github: any = null;
    if (user.githubToken) {
      try {
        github = await fetchGithubFor(user.githubToken);
      } catch {
        github = null;
      }
    }

    res.json({
      profile: {
        username: user.username,
        displayName: user.displayName || user.username,
        bio: user.bio,
      },
      links: links.map((l) => ({
        id: l._id,
        label: l.label,
        url: l.url,
        platform: l.platform,
      })),
      github,
    });
  } catch (e) {
    next(e);
  }
});

export default router;
