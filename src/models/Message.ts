import { Schema, model, models, Types } from "mongoose";

const MessageSchema = new Schema(
  {
    fromUserId: { type: Types.ObjectId, ref: "User" },
    // opcional: contacto anónimo
    fromEmail: String,
    name: String,
    subject: String,
    body: String,
    quoteId: { type: Types.ObjectId, ref: "Quote" }, // si está ligado a una cotización
    status: { type: String, enum: ["new", "read", "replied"], default: "new", index: true },
  },
  { timestamps: true }
);

export const Message = models.Message || model("Message", MessageSchema);
