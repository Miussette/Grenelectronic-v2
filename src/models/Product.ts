import { Schema, model, models } from "mongoose";

const ProductSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true, index: true },
    price: { type: Number, required: true },
    costPrice: { type: Number },
    sku: { type: String, index: true },
    images: [{ type: String }],
    stock: { type: Number, default: 0 },
    categories: [{ type: String }],
    specs: { type: Schema.Types.Mixed },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product = models.Product || model("Product", ProductSchema);