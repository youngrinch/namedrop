import type { MetadataRoute } from "next";

// Lets you add Namedrop to a phone's home screen so it opens like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Namedrop",
    short_name: "Namedrop",
    description: "Rate baby names together.",
    start_url: "/",
    display: "standalone",
    background_color: "#d9d4f4",
    theme_color: "#d9d4f4",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
