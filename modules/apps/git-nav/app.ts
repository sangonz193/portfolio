import { env } from "@/env/client"

import { App } from "../schema"

export const gitNavApp = {
  id: "git-nav",
  name: "Git Nav",
  icon: {
    type: "url",
    src: `https://git-nav.dev/demo/app-icon.svg?${env.NEXT_PUBLIC_ICON_QUERY_PARAM}`,
  },
  src: "https://git-nav.dev/demo",
  translucent: true,
  initialSize: { width: 1200, height: 800 },
} satisfies App
