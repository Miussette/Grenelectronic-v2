import { Schema, model, models } from "mongoose";

const UserSchema = new Schema(
  {
    name: String,
    email: { type: String, unique: true, index: true, sparse: true },
    image: String,
    role: { type: String, enum: ["admin", "customer"], default: "customer", index: true },
  },
  { timestamps: true }
);

export const User = models.User || model("User", UserSchema);
