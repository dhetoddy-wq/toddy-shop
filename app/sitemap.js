export default function sitemap() {
  const base = "https://www.dhetoddyfamilyrestaurant.com";
  const now = new Date();
  return [
    { url: `${base}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${base}/menu`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/find-us`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/story`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
  ];
}
