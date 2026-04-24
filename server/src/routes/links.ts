import { Router } from "express";
import { z } from "zod";
import Link, { PLATFORM_VALUES } from "../models/Link.js";
import { auth, type AuthedRequest } from "../middleware/auth.js";

const router = Router();

const linkSchema = z.object({
  label: z.string().trim().min(1).max(60),
  url: z.string().trim().url().max(500),
  platform: z.enum(PLATFORM_VALUES).default("other"),
  order: z.number().int().min(0).max(999).optional(),
});

router.get("/", auth, async (req: AuthedRequest, res, next) => {
  try {
    const links = await Link.find({ user: req.userId }).sort({
      order: 1,
      createdAt: 1,
    });
    res.json({ links });
  } catch (e) {
    next(e);
  }
});

router.post("/", auth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = linkSchema.safeParse(req.body);
    if (!parsed.success)
      return next({ status: 400, message: parsed.error.issues[0].message });
    const link = await Link.create({ ...parsed.data, user: req.userId });
    res.json({ link });
  } catch (e) {
    next(e);
  }
});

router.put("/:id", auth, async (req: AuthedRequest, res, next) => {
  try {
    const parsed = linkSchema.partial().safeParse(req.body);
    if (!parsed.success)
      return next({ status: 400, message: parsed.error.issues[0].message });
    const link = await Link.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      parsed.data,
      { new: true }
    );
    if (!link) return next({ status: 404, message: "Not found" });
    res.json({ link });
  } catch (e) {
    next(e);
  }
});

router.delete("/:id", auth, async (req: AuthedRequest, res, next) => {
  try {
    await Link.deleteOne({ _id: req.params.id, user: req.userId });
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

export default router;
