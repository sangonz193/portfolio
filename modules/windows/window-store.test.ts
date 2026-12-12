import { GlobalRegistrator } from "@happy-dom/global-registrator"
import { expect, test } from "bun:test"

import { aiCodingWorkshopApp } from "@/modules/apps/ai-coding-workshop/app"
import { gitNavApp } from "@/modules/apps/git-nav/app"
import { meApp } from "@/modules/apps/me/app"
import { workApp } from "@/modules/apps/work/app"
import { viewportSizeStore } from "@/modules/viewport/size-store"

import { windowsStore } from "./windows-store"

test("clamps an overflowing initial window position and preserves a fitting cascade", async () => {
  const viewport = { width: 1280, height: 800 }
  const { width, height } = viewportSizeStore
  GlobalRegistrator.register(viewport)
  viewportSizeStore.setSize(viewport)

  try {
    windowsStore.openApp(meApp)
    windowsStore.openApp(workApp)
    windowsStore.openApp(aiCodingWorkshopApp)
    windowsStore.openApp(gitNavApp)

    const [, work, , gitNav] = windowsStore.windows
    expect(work.positioning).toEqual({ x: 286, y: 114, width: 760, height: 560 })
    expect(gitNav.positioning).toEqual({ x: 80, y: 60, width: 1200, height: 676 })
  } finally {
    for (const { id } of [...windowsStore.windows]) windowsStore.closeWindow(id)
    viewportSizeStore.setSize({ width, height })
    await GlobalRegistrator.unregister()
  }
})
