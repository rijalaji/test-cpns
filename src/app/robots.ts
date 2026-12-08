import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/profile", "/privacy", "/terms"],
        disallow: ["/admin", "/api/", "/exam/", "/result/"],
      },
    ],
  };
}
