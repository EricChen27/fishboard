import mongoose, { Schema, InferSchemaType } from "mongoose";

const PLATFORMS = [
  "github",
  "x",
  "reddit",
  "discord",
  "roblox",
  "youtube",
  "twitch",
  "instagram",
  "tiktok",
  "linkedin",
  "website",
  "other",
] as const;

const linkSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    label: { type: String, required: true, maxlength: 60 },
    url: { type: String, required: true, maxlength: 500 },
    platform: { type: String, enum: PLATFORMS, default: "other" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const PLATFORM_VALUES = PLATFORMS;
export type LinkDoc = InferSchemaType<typeof linkSchema>;
export default mongoose.model("Link", linkSchema);
