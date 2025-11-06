import { Schema, model, models, Types } from "mongoose";

const QuoteSchema = new Schema(
  {
    customerId: { type: Types.ObjectId, ref: "User", required: true, index: true },
    items: [
      {
        productId: { type: Types.ObjectId, ref: "Product" },
        name: String,
        price: Number,
        qty: Number,
      },
    ],
    note: String,
    status: { type: String, enum: ["open", "answered", "closed"], default: "open", index: true },
    totals: {
      subtotal: Number,
      shipping: Number,
      taxes: Number,
      total: Number,
    },
  },
  { timestamps: true }
);

export const Quote = models.Quote || model("Quote", QuoteSchema);
