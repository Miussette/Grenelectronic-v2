import WooCommerceRestApi from "@woocommerce/woocommerce-rest-api";

export const wc = new WooCommerceRestApi({
  url: process.env.WC_URL!,
  consumerKey: process.env.WC_KEY!,
  consumerSecret: process.env.WC_SECRET!,
  version: "wc/v3",
});