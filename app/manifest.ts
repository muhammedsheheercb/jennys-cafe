import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jenny's Restaurant, Café & Bar",
    short_name: "Jenny's",
    description:
      "A restaurant, café and bar on Stanley Square in Sale: all-day breakfast and brunch, burgers, proper coffee, wine and Saturday dinners. See the menu or book.",
    start_url: "/",
    display: "browser",
    theme_color: "#070f2a",
    background_color: "#080d1c",
    icons: [
      { src: "/icon.png", sizes: "512x512", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
