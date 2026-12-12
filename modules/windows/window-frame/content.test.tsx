import { GlobalRegistrator } from "@happy-dom/global-registrator"
import { expect, test } from "bun:test"
import { readFileSync } from "node:fs"
import { act } from "react"
import { createRoot } from "react-dom/client"

import { TooltipProvider } from "@/components/ui/tooltip"
import { gitNavApp } from "@/modules/apps/git-nav/app"
import { focusedElementStore } from "@/modules/focused-element/store"

import { WindowManager } from "../window-manager"
import { windowsStore } from "../windows-store"

test("uses a flat backdrop while the translucent Git Nav window is unfocused", async () => {
  GlobalRegistrator.register({
    url: "https://portfolio.example/os",
    settings: {
      enableIframePageLoading: true,
      fetch: {
        interceptor: {
          async beforeAsyncRequest({ window }) {
            return new window.Response("<title>Demo</title>", {
              headers: { "Content-Type": "text/html" },
            })
          },
        },
      },
    },
  })
  Object.defineProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT", {
    configurable: true,
    value: true,
  })

  document.head.appendChild(document.createElement("style")).textContent =
    readFileSync(new URL("./window-frame.css", import.meta.url), "utf8")
  const container = document.body.appendChild(document.createElement("div"))
  const root = createRoot(container)
  const originalOpen = window.open
  let openedUrl = ""
  window.open = (url) => {
    openedUrl = String(url)
    return null
  }
  try {
    await act(async () => {
      windowsStore.openApp(gitNavApp)
      root.render(
        <TooltipProvider>
          <WindowManager />
        </TooltipProvider>,
      )
    })

    expect(container.querySelector("iframe")?.src).toBe(
      "https://git-nav.dev/demo?translucent=",
    )
    const openInNewTab = container.querySelector<HTMLButtonElement>(
      'button[title="Open in new tab"]',
    )!
    await act(async () => openInNewTab.click())
    expect(openedUrl).toBe("https://git-nav.dev/demo")

    const frame = container.querySelector<HTMLDivElement>(".window-frame")!
    await act(async () => focusedElementStore.setFocusedElement(frame))
    expect(getComputedStyle(frame).backdropFilter).toBe("blur(20px)")
    expect(frame.querySelector(".window-frame-dim")).toBe(null)
    await act(async () => focusedElementStore.setFocusedElement(document.body))
    expect(getComputedStyle(frame).backdropFilter).toBe("")
    expect(getComputedStyle(frame).backgroundColor).toBe("rgb(26 32 38)")
    expect(frame.querySelector(".window-frame-dim") !== null).toBe(true)
    await act(async () => focusedElementStore.setFocusedElement(frame))
    expect(getComputedStyle(frame).backdropFilter).toBe("blur(20px)")

    const close = container.querySelector<HTMLButtonElement>(
      'button[title="Close"]',
    )!
    await act(async () => close.click())
    expect(container.querySelector("iframe")).toBe(null)
  } finally {
    window.open = originalOpen
    await act(async () => root.unmount())
    focusedElementStore.setFocusedElement(null)
    Reflect.deleteProperty(globalThis, "IS_REACT_ACT_ENVIRONMENT")
    await GlobalRegistrator.unregister()
  }
})
