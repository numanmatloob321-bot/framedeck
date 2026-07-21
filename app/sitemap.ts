import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const paths = [
    "",
    "/sign-up",
    "/sign-in",
    "/for/wedding-photographers",
    "/for/real-estate-photographers",
    "/for/videographers",
    "/for/marketing-agencies",
    "/vs/pixieset",
    "/vs/framebird",
    "/vs/picflow",
  ];

  return paths.map((path) => ({
    url: `${base}${path}`,
    lastModified: new Date(),
  }));
}
