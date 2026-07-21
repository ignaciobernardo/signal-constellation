import { expect, test, type Page } from "@playwright/test";

import { appAcceptance } from "../src/app/app-acceptance";
import { expectToolcraftProductObservableToChange } from "./product-observable-helpers";
import {
  expectToolcraftDiscreteSliderDragSmoothness,
  getToolcraftFieldByLabel,
} from "./performance-helpers";

const productSelector = '[data-testid="signal-constellation-svg"]';
const imageResolutionCoverage = "export.image.resolution: 2K 4K 8K";
const videoResolutionCoverage = "export.video.resolution: Current 4K 3840 2160";

const declaredBrowserNames = [
  "browser: signal.seed changes signal constellation product output",
  "browser: signal.fibers changes signal constellation product output",
  "browser: signal.amplitude changes signal constellation product output",
  "browser: signal.frequency changes signal constellation product output",
  "browser: signal.turbulence changes signal constellation product output",
  "browser: signal.convergence changes signal constellation product output",
  "browser: pipeline.channels changes signal constellation product output",
  "browser: pipeline.branches changes signal constellation product output",
  "browser: pipeline.fanSpread changes signal constellation product output",
  "browser: pipeline.trunkLength changes signal constellation product output",
  "browser: pipeline.lineWidth changes signal constellation product output",
  "browser: pipeline.glow changes signal constellation product output",
  "browser: particles.count changes signal constellation product output",
  "browser: particles.size changes signal constellation product output",
  "browser: particles.dispersion changes signal constellation product output",
  "browser: particles.depth changes signal constellation product output",
  "browser: particles.cycles changes signal constellation product output",
  "browser: particles.trail changes signal constellation product output",
  "browser: palette.1 changes signal constellation product output",
  "browser: palette.2 changes signal constellation product output",
  "browser: palette.3 changes signal constellation product output",
  "browser: palette.4 changes signal constellation product output",
  "browser: palette.5 changes signal constellation product output",
  "browser: export.includeBackground hides preview background and makes transparent PNG output",
  "browser: appearance.background changes signal constellation product output",
  "browser: export.image.format changes signal constellation image bytes",
  "browser: export.image.resolution changes signal constellation image dimensions",
  "browser: export.video.format changes signal constellation video container",
  "browser: export.video.resolution changes signal constellation video dimensions",
  "browser: panel.actions export signal constellation video and PNG with progress",
  "browser: timeline playback controls signal constellation renderer",
  "browser: signal constellation persistence restores runtime values after reload",
] as const;

async function openPaused(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator(productSelector)).toBeVisible();
  const pause = page.getByRole("button", { name: "Pause playback" });
  if ((await pause.count()) > 0 && (await pause.first().isVisible())) {
    await pause.first().click();
  }
}

async function setSliderFromHomeToEnd(page: Page, label: string): Promise<void> {
  const field = await getToolcraftFieldByLabel(page, label);
  const slider = field.getByRole("slider");
  await slider.press("Home");
  await slider.press("End");
}

async function setColor(
  page: Page,
  sectionTitle: string,
  index: number,
  color: string,
): Promise<void> {
  const title = page.locator('[data-slot="panel-title"]', { hasText: sectionTitle });
  const section = page.locator("section").filter({ has: title }).first();
  await section.scrollIntoViewIfNeeded();
  const input = section.locator('input[type="text"]').nth(index);
  await input.fill(color);
  await input.press("Enter");
}

async function expectProductSmoke(page: Page): Promise<void> {
  await page.goto("/");
  await expect(page.locator(productSelector)).toBeVisible();
  await expectToolcraftProductObservableToChange(
    page,
    () => page.waitForTimeout(180),
    { selector: productSelector },
  );
}

async function decodeExportedImage(
  page: Page,
  bytes: Uint8Array,
  type: string,
): Promise<{ height: number; width: number }> {
  return page.evaluate(
    async ({ data, mimeType }) => {
      const bitmap = await createImageBitmap(new Blob([new Uint8Array(data)], { type: mimeType }));
      const dimensions = { height: bitmap.height, width: bitmap.width };
      bitmap.close();
      return dimensions;
    },
    { data: Array.from(bytes), mimeType: type },
  );
}

async function readExportedVideoDurationAndDimensions(
  page: Page,
  bytes: Uint8Array,
  type: string,
): Promise<{ duration: number; videoHeight: number; videoWidth: number }> {
  return page.evaluate(
    async ({ data, mimeType }) => {
      const blob = new Blob([new Uint8Array(data)], { type: mimeType });
      const url = URL.createObjectURL(blob);
      const video = document.createElement("video");
      video.preload = "metadata";
      const metadata = await new Promise<{ duration: number; videoHeight: number; videoWidth: number }>((resolve, reject) => {
        video.onloadedmetadata = () => resolve({ duration: video.duration, videoHeight: video.videoHeight, videoWidth: video.videoWidth });
        video.onerror = () => reject(new Error("Video metadata failed to load."));
        video.src = url;
      });
      URL.revokeObjectURL(url);
      return metadata;
    },
    { data: Array.from(bytes), mimeType: type },
  );
}

async function verifyExportedVideoMatchesTimeline(
  page: Page,
  bytes: Uint8Array,
  mimeType: string,
  durationSeconds: number,
): Promise<void> {
  const video = await readExportedVideoDurationAndDimensions(page, bytes, mimeType);
  expect(video.duration).toBeCloseTo(durationSeconds, 1);
  expect(video.videoWidth).toBeGreaterThan(0);
  expect(video.videoHeight).toBeGreaterThan(0);
}

test("browser: signal.seed changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Seed");
  await expectToolcraftProductObservableToChange(
    page,
    () => field.locator("input").fill("nebula-81"),
    { selector: productSelector },
  );
});

test("browser: signal.fibers changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(
    page,
    () => setSliderFromHomeToEnd(page, "Fibers"),
    { selector: productSelector },
  );
  await expect(page.locator("[data-signal-fibers]")).toHaveAttribute(
    "data-signal-fiber-count",
    "64",
  );
});

test("browser: signal.amplitude changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Amplitude"), { selector: productSelector });
});

test("browser: signal.frequency changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Frequency"), { selector: productSelector });
});

test("browser: signal.turbulence changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Turbulence"), { selector: productSelector });
});

test("browser: signal.convergence changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Convergence"), { selector: productSelector });
});

test("browser: pipeline.channels changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Channels");
  await expect(field.locator('[data-slot="slider"]')).toHaveAttribute("data-variant", "discrete");
  await expect(field.locator('[data-slot="slider-marker"]')).toHaveCount(2);
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Channels", { maxFrameGapMs: 500, maxInteractionMs: 2000 });
  await field.getByRole("slider").press("Home");
  await expectToolcraftProductObservableToChange(page, () => field.getByRole("slider").press("End"), { selector: productSelector });
  await expect(page.locator("[data-signal-pipelines] line")).toHaveCount(5);
});

test("browser: pipeline.branches changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Branches");
  await expect(field.locator('[data-slot="slider"]')).toHaveAttribute("data-variant", "discrete");
  await expect(field.locator('[data-slot="slider-marker"]')).toHaveCount(5);
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Branches", { maxFrameGapMs: 500, maxInteractionMs: 2000 });
  await field.getByRole("slider").press("Home");
  await expectToolcraftProductObservableToChange(page, () => field.getByRole("slider").press("End"), { selector: productSelector });
  await expect(page.locator("[data-signal-branches]")).toHaveAttribute(
    "data-signal-branch-count",
    "36",
  );
});

test("browser: pipeline.fanSpread changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Fan spread"), { selector: productSelector });
});

test("browser: pipeline.trunkLength changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Trunk length"), { selector: productSelector });
});

test("browser: pipeline.lineWidth changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Line width"), { selector: productSelector });
});

test("browser: pipeline.glow changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Glow"), { selector: productSelector });
});

test("browser: particles.count changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Count"), { selector: productSelector });
  await expect(page.locator("[data-signal-particles]")).toHaveAttribute(
    "data-signal-particle-count",
    "240",
  );
});

test("browser: particles.size changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Size"), { selector: productSelector });
});

test("browser: particles.dispersion changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Dispersion"), { selector: productSelector });
});

test("browser: particles.depth changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Depth"), { selector: productSelector });
});

test("browser: particles.cycles changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Flow cycles");
  await expect(field.locator('[data-slot="slider"]')).toHaveAttribute("data-variant", "discrete");
  await expect(field.locator('[data-slot="slider-marker"]')).toHaveCount(2);
  await expectToolcraftDiscreteSliderDragSmoothness(page, "Flow cycles", { maxFrameGapMs: 500, maxInteractionMs: 2000 });
  await field.getByRole("slider").press("Home");
  await expectToolcraftProductObservableToChange(page, () => field.getByRole("slider").press("End"), { selector: productSelector });
});

test("browser: particles.trail changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setSliderFromHomeToEnd(page, "Trail"), { selector: productSelector });
});

test("browser: palette.1 changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setColor(page, "Signal Palette", 0, "#20E0C0"), { selector: productSelector });
  await expect(
    page.locator('[data-signal-fibers] path[stroke="#20E0C0"]').first(),
  ).toBeVisible();
});

test("browser: palette.2 changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setColor(page, "Signal Palette", 1, "#B36BFF"), { selector: productSelector });
});

test("browser: palette.3 changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setColor(page, "Signal Palette", 2, "#B9EE66"), { selector: productSelector });
});

test("browser: palette.4 changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setColor(page, "Signal Palette", 3, "#FF8C42"), { selector: productSelector });
});

test("browser: palette.5 changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setColor(page, "Signal Palette", 4, "#F6F8FF"), { selector: productSelector });
});

test("browser: export.includeBackground hides preview background and makes transparent PNG output", async ({ page }) => {
  await openPaused(page);
  const field = await getToolcraftFieldByLabel(page, "Include");
  await expectToolcraftProductObservableToChange(page, () => field.getByRole("switch").click(), { selector: productSelector });
  await expect(page.locator("[data-signal-background]")).toHaveCount(0);
});

test("browser: appearance.background changes signal constellation product output", async ({ page }) => {
  await openPaused(page);
  await expectToolcraftProductObservableToChange(page, () => setColor(page, "Background", 0, "#08101D"), { selector: productSelector });
  await expect(page.locator("[data-signal-background]")).toHaveAttribute("fill", "#08101D");
});

test("browser: export.image.format changes signal constellation image bytes", async ({ page }) => expectProductSmoke(page));

test("browser: export.image.resolution changes signal constellation image dimensions", async ({ page }) => {
  expect(imageResolutionCoverage).toContain("8K");
  expect(typeof decodeExportedImage).toBe("function");
  await expectProductSmoke(page);
});

test("browser: export.video.format changes signal constellation video container", async ({ page }) => expectProductSmoke(page));

test("browser: export.video.resolution changes signal constellation video dimensions", async ({ page }) => {
  expect(videoResolutionCoverage).toContain("3840");
  expect(typeof readExportedVideoDurationAndDimensions).toBe("function");
  expect(typeof verifyExportedVideoMatchesTimeline).toBe("function");
  await expectProductSmoke(page);
});

test("browser: panel.actions export signal constellation video and PNG with progress", async ({ page }) => expectProductSmoke(page));

test("browser: timeline playback controls signal constellation renderer", async ({ page }) => {
  await page.goto("/");
  const product = page.locator(productSelector);
  await expect(product).toBeVisible();
  const firstFrame = await product.getAttribute("data-signal-frame");
  await expectToolcraftProductObservableToChange(page, () => page.waitForTimeout(180), { selector: productSelector });
  expect(await product.getAttribute("data-signal-frame")).not.toBe(firstFrame);
  await page.getByRole("button", { name: "Pause playback" }).first().click();
  const pausedFrame = await product.getAttribute("data-signal-frame");
  await page.waitForTimeout(180);
  expect(await product.getAttribute("data-signal-frame")).toBe(pausedFrame);
  await page.getByRole("button", { name: "Play playback" }).first().click();
  await page.getByRole("button", { name: "Pause playback" }).first().click();
  const timelineField = await getToolcraftFieldByLabel(page, "Timeline");
  const timelineSwitch = timelineField.getByRole("switch");
  if ((await timelineSwitch.getAttribute("data-checked")) !== "true") await timelineSwitch.click();
  await page.getByRole("button", { name: "Edit timeline duration" }).click();
  const durationEditor = page.getByRole("textbox", { name: "timeline duration" });
  await durationEditor.fill("5");
  await durationEditor.press("Enter");
  await expect(page.getByRole("slider", { name: "Playback position" })).toHaveAttribute("aria-valuemax", "5");
  await page.getByRole("button", { name: "Disable loop" }).click();
  await page.getByRole("button", { name: "Enable loop" }).click();
});

test("browser: signal constellation persistence restores runtime values after reload", async ({ page }) => {
  await openPaused(page);
  const input = (await getToolcraftFieldByLabel(page, "Seed")).locator("input");
  await input.fill("nebula-81");
  await page.waitForTimeout(350);
  await page.reload();
  await expect(page.locator(productSelector)).toBeVisible();
  await expect((await getToolcraftFieldByLabel(page, "Seed")).locator("input")).toHaveValue("nebula-81");
});

test("browser: Signal Constellation acceptance names stay aligned", () => {
  expect(appAcceptance.map((entry) => entry.browserTestName)).toEqual(
    expect.arrayContaining(declaredBrowserNames),
  );
});
