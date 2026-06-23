import { test, expect } from "@playwright/test";

/**
 * US-028 — Demo Scenario: L'utente esporta il distillato in PDF stilizzato
 *
 * Demonstrates: L'utente apre la pagina di dettaglio di un distillato completato,
 * clicca il bottone "Esporta PDF", e il browser scarica un file .pdf.
 *
 * Prerequisiti:
 * - Dev server running at http://localhost:3000
 * - TEST_USER_EMAIL e TEST_USER_PASSWORD env vars impostati
 * - TEST_DONE_JOB_ID: ID di un job DONE nel DB
 * - TEST_PENDING_JOB_ID: ID di un job non-DONE nel DB (per il secondo test)
 */

test.use({
  video: "on",
  launchOptions: { slowMo: 300 },
  viewport: { width: 1280, height: 720 },
});

test("demo__utente-esporta-PDF-da-distillato-completato", async ({ page }) => {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;
  const doneJobId = process.env.TEST_DONE_JOB_ID;

  if (!email || !password) {
    test.skip(true, "TEST_USER_EMAIL e TEST_USER_PASSWORD non impostati — skip demo");
    return;
  }

  if (!doneJobId) {
    test.skip(
      true,
      "TEST_DONE_JOB_ID non impostato — il demo richiede un job DONE nel DB. Skip."
    );
    return;
  }

  const signinResponse = await page.request.post("/api/auth/signin", {
    data: { email, password },
  });
  expect(signinResponse.ok()).toBeTruthy();

  await page.goto(`/distill/${doneJobId}`);

  await expect(page.getByTestId("pdf-export-btn")).toBeVisible();

  const downloadPromise = page.waitForEvent("download");
  await page.getByTestId("pdf-export-btn").click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toMatch(/\.pdf$/);

  await page.waitForTimeout(1500);
});

test("bottone-assente-su-job-non-DONE", async ({ page }) => {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;
  const pendingJobId = process.env.TEST_PENDING_JOB_ID;

  if (!email || !password) {
    test.skip(true, "TEST_USER_EMAIL e TEST_USER_PASSWORD non impostati — skip");
    return;
  }

  if (!pendingJobId) {
    test.skip(
      true,
      "TEST_PENDING_JOB_ID non impostato — richiede un job non-DONE nel DB. Skip."
    );
    return;
  }

  const signinResponse = await page.request.post("/api/auth/signin", {
    data: { email, password },
  });
  expect(signinResponse.ok()).toBeTruthy();

  await page.goto(`/distill/${pendingJobId}`);

  await expect(page.getByTestId("pdf-export-btn")).not.toBeVisible();
});
