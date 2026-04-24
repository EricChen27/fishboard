import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import User from "../models/User.js";
import { auth, type AuthedRequest } from "../middleware/auth.js";

const router = Router();

const credsSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(8).max(200),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3)
    .max(24)
    .regex(/^[a-z0-9_-]+$/),
});

function sign(id: string) {
  return jwt.sign({ sub: id }, process.env.JWT_SECRET!, { expiresIn: "30d" });
}

router.post("/signup", async (req, res, next) => {
  try {
    const parsed = credsSchema.safeParse(req.body);
    if (!parsed.success)
      return next({ status: 400, message: parsed.error.issues[0].message });
    const { email, password, username } = parsed.data;
    const dupe = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username }],
    });
    if (dupe)
      return next({ status: 409, message: "Email or username already in use" });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, username, passwordHash });
    res.json({
      token: sign(user._id.toString()),
      user: { id: user._id, email: user.email, username: user.username },
    });
  } catch (e) {
    next(e);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const schema = z.object({
      email: z.string().trim().email(),
      password: z.string().min(1),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return next({ status: 400, message: "Invalid input" });
    const user = await User.findOne({
      email: parsed.data.email.toLowerCase(),
    });
    if (!user) return next({ status: 401, message: "Invalid credentials" });
    const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!ok) return next({ status: 401, message: "Invalid credentials" });
    res.json({
      token: sign(user._id.toString()),
      user: { id: user._id, email: user.email, username: user.username },
    });
  } catch (e) {
    next(e);
  }
});

router.get("/me", auth, async (req: AuthedRequest, res, next) => {
  try {
    const user = await User.findById(req.userId).select(
      "email username displayName bio githubToken createdAt"
    );
    if (!user) return next({ status: 404, message: "Not found" });
    res.json({
      user: {
        id: user._id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        bio: user.bio,
        hasGithubToken: !!user.githubToken,
      },
    });
  } catch (e) {
    next(e);
  }
});

router.put("/me", auth, async (req: AuthedRequest, res, next) => {
  try {
    const schema = z.object({
      displayName: z.string().trim().max(60).optional(),
      bio: z.string().trim().max(200).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) return next({ status: 400, message: "Invalid input" });
    const user = await User.findByIdAndUpdate(req.userId, parsed.data, {
      new: true,
    }).select("email username displayName bio githubToken");
    res.json({
      user: {
        id: user!._id,
        email: user!.email,
        username: user!.username,
        displayName: user!.displayName,
        bio: user!.bio,
        hasGithubToken: !!user!.githubToken,
      },
    });
  } catch (e) {
    next(e);
  }
});

export default router;
