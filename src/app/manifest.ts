import type { MetadataRoute } from "next";

// Installing the site to the home screen on Android makes it an app, and
// share_target puts "Recipe Saver" in Chrome's Share menu. A shared link
// opens /save, which starts reading it straight away.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Recipe Saver",
    short_name: "Recipes",
    description: "A private recipe book.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0f172a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    share_target: {
      action: "/save",
      method: "GET",
      params: { title: "title", text: "text", url: "url" },
    },
  };
}
