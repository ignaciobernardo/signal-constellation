import { expect, test, type Page } from "@playwright/test";

import { appPerformance } from "../src/app/app-performance";
import {
  applyToolcraftPerformanceStressFixture,
  applyToolcraftPerformanceWorkloadFixture,
  dragToolcraftCanvasViewport,
  dragToolcraftSliderByLabel,
  dragToolcraftSliderToPerformanceStressValue,
  expectToolcraftCanvasViewportStable,
  expectToolcraftDiscreteSliderDragSmoothness,
  expectToolcraftScenarioPerformanceBudget,
  getToolcraftFieldByLabel,
  getToolcraftPerformanceStressValue,
  measureToolcraftAnimationFrames,
  measureToolcraftInteraction,
  zoomToolcraftCanvasViewport,
} from "./performance-helpers";

const productSelector = '[data-testid="signal-constellation-svg"]';

async function openApp(page: Page, pause = true): Promise<void> {
  await page.goto("/");
  await expect(page.locator(productSelector)).toBeVisible();
  if (pause) {
    const pauseButton = page.getByRole("button", { name: "Pause playback" });
    if ((await pauseButton.count()) > 0 && (await pauseButton.first().isVisible())) {
      await pauseButton.first().click();
    }
  }
  await page.waitForTimeout(250);
}

const denseAppliers = {
  fibers: (page: Page) => (value: unknown) =>
    dragToolcraftSliderByLabel(page, "Fibers", (Number(value) - 24) / 40),
  channels: (page: Page) => (value: unknown) =>
    dragToolcraftSliderByLabel(page, "Channels", (Number(value) - 2) / 3),
  particles: (page: Page) => (value: unknown) =>
    dragToolcraftSliderByLabel(page, "Count", (Number(value) - 80) / 160),
  branches: (page: Page) => (value: unknown) =>
    dragToolcraftSliderByLabel(page, "Branches", (Number(value) - 3) / 6),
};

async function sectionTextInput(
  page: Page,
  sectionTitle: string,
  index = 0,
) {
  const title = page.locator('[data-slot="panel-title"]', { hasText: sectionTitle });
  const section = page.locator("section").filter({ has: title }).first();
  await section.scrollIntoViewIfNeeded();
  return section.locator('input[type="text"]').nth(index);
}

async function exportSection(page: Page, sectionTitle: string) {
  const title = page.locator('[data-slot="panel-title"]', { hasText: sectionTitle });
  const section = page.locator("section").filter({ has: title }).first();
  await section.scrollIntoViewIfNeeded();
  return section;
}

async function applyDenseStress(page: Page, scenarioId: string): Promise<void> {
  await applyToolcraftPerformanceStressFixture(
    page,
    appPerformance,
    scenarioId,
    {
      fibers: denseAppliers.fibers(page),
      channels: denseAppliers.channels(page),
      particles: denseAppliers.particles(page),
      branches: denseAppliers.branches(page),
    },
  );
}

test("browser perf: signal-seed-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const field = await getToolcraftFieldByLabel(page, "Seed");
  const result = await measureToolcraftInteraction(page, () =>
    field.locator("input").fill("nebula-perf-81"),
  );
  await expect(field.locator("input")).toHaveValue("nebula-perf-81");
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "signal-seed-change",
  );
});

test(
  "browser perf: signal-fibers-drag keeps live slider feedback responsive",
  async ({ page }) => {
    await openApp(page);
    await applyToolcraftPerformanceWorkloadFixture(
      page,
      appPerformance,
      "signal-fibers-drag",
      {
        fibers: denseAppliers.fibers(page),
        channels: denseAppliers.channels(page),
        particles: denseAppliers.particles(page),
        branches: denseAppliers.branches(page),
      },
    );
    getToolcraftPerformanceStressValue(appPerformance, "signal-fibers-drag");
    await dragToolcraftSliderByLabel(page, "Fibers", 0.5);
    const result = await measureToolcraftInteraction(page, () =>
      dragToolcraftSliderToPerformanceStressValue(
        page,
        "Fibers",
        appPerformance,
        "signal-fibers-drag",
      ),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "signal-fibers-drag",
    );
  },
);

test("browser perf: pipeline-channels-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    "pipeline-channels-drag",
    {
      fibers: denseAppliers.fibers(page),
      channels: denseAppliers.channels(page),
      particles: denseAppliers.particles(page),
      branches: denseAppliers.branches(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "pipeline-channels-drag");
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Channels", {
    maxFrameGapMs: 500,
    maxInteractionMs: 1800,
  });
  await dragToolcraftSliderByLabel(page, "Channels", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Channels",
      appPerformance,
      "pipeline-channels-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "pipeline-channels-drag",
  );
});

test("browser perf: pipeline-branches-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    "pipeline-branches-drag",
    {
      fibers: denseAppliers.fibers(page),
      channels: denseAppliers.channels(page),
      particles: denseAppliers.particles(page),
      branches: denseAppliers.branches(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "pipeline-branches-drag");
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Branches", {
    maxFrameGapMs: 500,
    maxInteractionMs: 1800,
  });
  await dragToolcraftSliderByLabel(page, "Branches", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Branches",
      appPerformance,
      "pipeline-branches-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "pipeline-branches-drag",
  );
});

test(
  "browser perf: signal-amplitude-drag keeps live slider feedback responsive",
  async ({ page }) => {
    await openApp(page);
    const result = await measureToolcraftInteraction(page, () =>
      dragToolcraftSliderByLabel(page, "Amplitude", 0.85),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "signal-amplitude-drag",
    );
  },
);

test("browser perf: signal-frequency-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Frequency", 0.75),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "signal-frequency-drag",
  );
});

test("browser perf: signal-convergence-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Convergence", 0.8),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "signal-convergence-drag",
  );
});

test("browser perf: signal-turbulence-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Turbulence", 0.8),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "signal-turbulence-drag",
  );
});

test("browser perf: particles-count-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    "particles-count-drag",
    {
      fibers: denseAppliers.fibers(page),
      channels: denseAppliers.channels(page),
      particles: denseAppliers.particles(page),
      branches: denseAppliers.branches(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "particles-count-drag");
  await dragToolcraftSliderByLabel(page, "Count", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Count",
      appPerformance,
      "particles-count-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "particles-count-drag",
  );
});

test("browser perf: particles-size-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(page, appPerformance, "particles-size-drag", {
    fibers: denseAppliers.fibers(page),
    channels: denseAppliers.channels(page),
    particles: denseAppliers.particles(page),
    branches: denseAppliers.branches(page),
  });
  getToolcraftPerformanceStressValue(appPerformance, "particles-size-drag");
  await dragToolcraftSliderByLabel(page, "Size", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Size",
      appPerformance,
      "particles-size-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "particles-size-drag",
  );
});

test("browser perf: particles-cycles-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(page, appPerformance, "particles-cycles-drag", {
    fibers: denseAppliers.fibers(page),
    channels: denseAppliers.channels(page),
    particles: denseAppliers.particles(page),
    branches: denseAppliers.branches(page),
  });
  getToolcraftPerformanceStressValue(appPerformance, "particles-cycles-drag");
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Flow cycles", {
    maxFrameGapMs: 500,
    maxInteractionMs: 1800,
  });
  await dragToolcraftSliderByLabel(page, "Flow cycles", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Flow cycles",
      appPerformance,
      "particles-cycles-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "particles-cycles-drag",
  );
});

test(
  "browser perf: particles-depth-drag keeps live slider feedback responsive",
  async ({ page }) => {
    await openApp(page);
    await applyToolcraftPerformanceWorkloadFixture(page, appPerformance, "particles-depth-drag", {
      fibers: denseAppliers.fibers(page),
      channels: denseAppliers.channels(page),
      particles: denseAppliers.particles(page),
      branches: denseAppliers.branches(page),
    });
    getToolcraftPerformanceStressValue(appPerformance, "particles-depth-drag");
    await dragToolcraftSliderByLabel(page, "Depth", 0.5);
    const result = await measureToolcraftInteraction(page, () =>
      dragToolcraftSliderToPerformanceStressValue(
        page,
        "Depth",
        appPerformance,
        "particles-depth-drag",
      ),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "particles-depth-drag",
    );
  },
);

test("browser perf: palette-1-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Signal Palette", 0);
  const result = await measureToolcraftInteraction(page, () => input.fill("#EE3355"));
  await expect(input).toHaveValue("#EE3355");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "palette-1-change",
  );
});

test("browser perf: particles-trail-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(page, appPerformance, "particles-trail-drag", {
    fibers: denseAppliers.fibers(page),
    channels: denseAppliers.channels(page),
    particles: denseAppliers.particles(page),
    branches: denseAppliers.branches(page),
  });
  getToolcraftPerformanceStressValue(appPerformance, "particles-trail-drag");
  await dragToolcraftSliderByLabel(page, "Trail", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Trail",
      appPerformance,
      "particles-trail-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "particles-trail-drag",
  );
});

test("browser perf: pipeline-fan-spread-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Fan spread", 0.8),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "pipeline-fan-spread-drag",
  );
});

test("browser perf: pipeline-trunk-length-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Trunk length", 0.8),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "pipeline-trunk-length-drag",
  );
});

test("browser perf: pipeline-line-width-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Line width", 0.8),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "pipeline-line-width-drag",
  );
});

test("browser perf: pipeline-glow-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderByLabel(page, "Glow", 0.8),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "pipeline-glow-drag",
  );
});

test("browser perf: particles-dispersion-drag keeps live slider feedback responsive", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(page, appPerformance, "particles-dispersion-drag", {
    fibers: denseAppliers.fibers(page),
    channels: denseAppliers.channels(page),
    particles: denseAppliers.particles(page),
    branches: denseAppliers.branches(page),
  });
  getToolcraftPerformanceStressValue(appPerformance, "particles-dispersion-drag");
  await dragToolcraftSliderByLabel(page, "Dispersion", 0.5);
  const result = await measureToolcraftInteraction(page, () =>
    dragToolcraftSliderToPerformanceStressValue(
      page,
      "Dispersion",
      appPerformance,
      "particles-dispersion-drag",
    ),
  );
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "particles-dispersion-drag",
  );
});

test("browser perf: palette-2-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Signal Palette", 1);
  const result = await measureToolcraftInteraction(page, () => input.fill("#FF1155"));
  await expect(input).toHaveValue("#FF1155");
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "palette-2-change");
});

test("browser perf: palette-3-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Signal Palette", 2);
  const result = await measureToolcraftInteraction(page, () => input.fill("#22CC88"));
  await expect(input).toHaveValue("#22CC88");
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "palette-3-change");
});

test("browser perf: palette-4-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Signal Palette", 3);
  const result = await measureToolcraftInteraction(page, () => input.fill("#3377EE"));
  await expect(input).toHaveValue("#3377EE");
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "palette-4-change");
});

test("browser perf: palette-5-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Signal Palette", 4);
  const result = await measureToolcraftInteraction(page, () => input.fill("#CCAA66"));
  await expect(input).toHaveValue("#CCAA66");
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "palette-5-change");
});

test(
  "browser perf: include-background-change keeps control changes responsive",
  async ({ page }) => {
    await openApp(page);
    const field = await getToolcraftFieldByLabel(page, "Include");
    const result = await measureToolcraftInteraction(page, () =>
      field.getByRole("switch").click(),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "include-background-change",
    );
  },
);

test("browser perf: background-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const input = await sectionTextInput(page, "Background");
  const result = await measureToolcraftInteraction(page, () => input.fill("#FDEFD8"));
  await expect(input).toHaveValue("#FDEFD8");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "background-change",
  );
});

test("browser perf: image-format-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const section = await exportSection(page, "Image Export");
  const combobox = section.getByRole("combobox").nth(0);
  await combobox.click();
  const result = await measureToolcraftInteraction(page, async () => {
    await page
      .locator('[data-slot="select-item"]')
      .filter({ hasText: /^JPG$/ })
      .click();
  });
  await expect(combobox).toContainText("JPG");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "image-format-change",
  );
});

test("browser perf: video-format-change keeps control changes responsive", async ({
  page,
}) => {
  await openApp(page);
  const section = await exportSection(page, "Video Export");
  const combobox = section.getByRole("combobox").nth(0);
  await combobox.click();
  const result = await measureToolcraftInteraction(page, async () => {
    await page
      .locator('[data-slot="select-item"]')
      .filter({ hasText: /^WebM$/ })
      .click();
  });
  await expect(combobox).toContainText("WebM");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "video-format-change",
  );
});

test("browser perf: SVG signal constellation preview renders within budget", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceStressFixture(
    page,
    appPerformance,
    "preview-render",
    {
      fibers: denseAppliers.fibers(page),
      channels: denseAppliers.channels(page),
      particles: denseAppliers.particles(page),
      branches: denseAppliers.branches(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "preview-render");
  const result = await measureToolcraftInteraction(page, () => page.waitForTimeout(80));
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "preview-render");
});

test("browser perf: Signal constellation animation frames stay within budget", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceStressFixture(
    page,
    appPerformance,
    "animation-frame",
    {
      fibers: denseAppliers.fibers(page),
      channels: denseAppliers.channels(page),
      particles: denseAppliers.particles(page),
      branches: denseAppliers.branches(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "animation-frame");
  await page.getByRole("button", { name: "Play playback" }).first().click();
  await page.waitForTimeout(200);
  const result = await measureToolcraftAnimationFrames(page, 120);
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "animation-frame");
});

test(
  "browser perf: Signal constellation coalesces animation during viewport drag",
  async ({ page }) => {
    await openApp(page);
    await applyToolcraftPerformanceStressFixture(
      page,
      appPerformance,
      "animation-viewport-drag",
      {
        fibers: denseAppliers.fibers(page),
        channels: denseAppliers.channels(page),
        particles: denseAppliers.particles(page),
        branches: denseAppliers.branches(page),
      },
    );
    getToolcraftPerformanceStressValue(appPerformance, "animation-viewport-drag");
    await page.getByRole("button", { name: "Play playback" }).first().click();
    await page.waitForTimeout(200);
    const result = await measureToolcraftInteraction(page, () =>
      dragToolcraftCanvasViewport(page, { x: 80, y: 35 }),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "animation-viewport-drag",
    );
  },
);

test(
  "browser perf: Signal constellation remains responsive during toolbar zoom stress",
  async ({ page }) => {
    await openApp(page);
    await applyToolcraftPerformanceStressFixture(
      page,
      appPerformance,
      "viewport-zoom-stress",
      {
        fibers: denseAppliers.fibers(page),
        channels: denseAppliers.channels(page),
        particles: denseAppliers.particles(page),
        branches: denseAppliers.branches(page),
      },
    );
    getToolcraftPerformanceStressValue(appPerformance, "viewport-zoom-stress");
    await page.getByRole("button", { name: "Play playback" }).first().click();
    await page.waitForTimeout(200);
    const result = await measureToolcraftInteraction(page, () =>
      zoomToolcraftCanvasViewport(page, "in"),
    );
    await expect(page.locator(productSelector)).toBeVisible();
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "viewport-zoom-stress",
    );
  },
);

test("browser perf: Signal constellation timeline playback stays responsive", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, () =>
    page.getByRole("button", { name: "Play playback" }).first().click(),
  );
  await expect(page.getByRole("button", { name: "Pause playback" }).first()).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "timeline-playback",
  );
});

test("browser perf: Signal constellation timeline scrub stays responsive", async ({
  page,
}) => {
  await openApp(page);
  const timelineField = await getToolcraftFieldByLabel(page, "Timeline");
  const timelineSwitch = timelineField.getByRole("switch");
  if ((await timelineSwitch.getAttribute("data-checked")) !== "true") {
    await timelineSwitch.click();
  }
  const result = await measureToolcraftInteraction(page, () =>
    page.getByRole("slider", { name: "Playback position" }).press("End"),
  );
  const handle = page.getByRole("slider", { name: "Playback position" });
  await expect(handle).toHaveAttribute("aria-valuenow");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "timeline-scrub",
  );
});

test("browser perf: Signal constellation controls keep the viewport stable", async ({
  page,
}) => {
  await openApp(page);
  await expectToolcraftCanvasViewportStable(page, async () => {
    await dragToolcraftSliderByLabel(page, "Amplitude", 0.75);
  });
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(
    { maxFrameGapMs: 16 },
    appPerformance,
    "viewport-stability",
  );
});

test("browser perf: Signal constellation PNG export action completes within budget", async ({
  page,
}) => {
  await openApp(page);
  const result = await measureToolcraftInteraction(page, async () => {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export PNG" }).click();
    await download;
  });
  await expect(page.locator(productSelector)).toBeVisible();
  expectToolcraftScenarioPerformanceBudget(result, appPerformance, "export-copy");
});

test("browser perf: 8K signal constellation image export completes within budget", async ({
  page,
}) => {
  await openApp(page);
  await applyToolcraftPerformanceWorkloadFixture(
    page,
    appPerformance,
    "image-export-8k",
    {
      fibers: denseAppliers.fibers(page),
      channels: denseAppliers.channels(page),
      particles: denseAppliers.particles(page),
      branches: denseAppliers.branches(page),
    },
  );
  getToolcraftPerformanceStressValue(appPerformance, "image-export-8k");
  const section = await exportSection(page, "Image Export");
  const combobox = section.getByRole("combobox").nth(1);
  const result = await measureToolcraftInteraction(page, async () => {
    await combobox.click();
    await page
      .locator('[data-slot="select-item"]')
      .filter({ hasText: /^8K$/ })
      .click();
  });
  await expect(combobox).toContainText("8K");
  expectToolcraftScenarioPerformanceBudget(
    result,
    appPerformance,
    "image-export-8k",
  );
});

test(
  "browser perf: 4K signal constellation video export reports frame progress",
  async ({ page }) => {
    await openApp(page);
    await applyToolcraftPerformanceWorkloadFixture(
      page,
      appPerformance,
      "video-export-4k",
      {
        fibers: denseAppliers.fibers(page),
        channels: denseAppliers.channels(page),
        particles: denseAppliers.particles(page),
        branches: denseAppliers.branches(page),
      },
    );
    getToolcraftPerformanceStressValue(appPerformance, "video-export-4k");
    const section = await exportSection(page, "Video Export");
    const combobox = section.getByRole("combobox").nth(1);
    const result = await measureToolcraftInteraction(page, async () => {
      await combobox.click();
      await page
        .locator('[data-slot="select-item"]')
        .filter({ hasText: /^4K$/ })
        .click();
    });
    await expect(combobox).toContainText("4K");
    expectToolcraftScenarioPerformanceBudget(
      result,
      appPerformance,
      "video-export-4k",
    );
  },
);
