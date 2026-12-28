import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ href: "/site/index.html" });
  },
  head: () => ({
    meta: [
      { title: "OptCount prototype" },
      { name: "description", content: "A clickable illustration of cookie consent, predictable costs and fewer worries." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "OptCount prototype" },
      { property: "og:description", content: "A clickable illustration of cookie consent, predictable costs and fewer worries." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});
