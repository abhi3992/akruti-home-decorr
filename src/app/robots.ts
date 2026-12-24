import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/cart", "/checkout", "/wishlist", "/order", "/api"],
    },
    sitemap: "https://www.akrutihomedecor.com/sitemap.xml",
  };
}
