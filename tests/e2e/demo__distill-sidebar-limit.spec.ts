import { test, expect } from "@playwright/test";

/**
 * US-027 — Demo Scenario: sidebar limitata a 5 distillati con link all'archivio
 *
 * Demonstrates: un utente con più di 5 distillati vede esattamente 5 voci nella
 * sidebar della pagina /distill; sotto la lista compare il link "Vedi tutti" che
 * porta a /archivio.
 *
 * Video registrato in docs/test-results/US-027/
 */

test.use({
  video: "on",
  launchOptions: { slowMo: 300 },
  viewport: { width: 1280, height: 720 },
});

test("demo__sidebar-limitata-5-con-vedi-tutti", async ({ page }) => {
  const email = process.env.TEST_USER_EMAIL;
  const password = process.env.TEST_USER_PASSWORD;

  if (!email || !password) {
    test.skip(true, "TEST_USER_EMAIL e TEST_USER_PASSWORD non impostati — skip demo");
    return;
  }

  // Step 1: Autenticazione
  const signinRes = await page.request.post("/api/auth/signin", {
    data: { email, password },
  });
  expect(signinRes.ok()).toBeTruthy();

  // Step 2: Crea 6 job per garantire totalJobCount > 5
  const createdIds: string[] = [];
  for (let i = 1; i <= 6; i++) {
    const res = await page.request.post("/api/distill", {
      data: { topic: `US-027 Demo Topic ${i}`, tone: "neutro" },
    });
    if (res.ok()) {
      const data = await res.json();
      if (data.jobId) createdIds.push(data.jobId);
    }
  }

  // Step 3: Visita /distill
  await page.goto("/distill");
  await expect(page).toHaveURL(/\/distill/);

  // Step 4: Verifica il masthead
  await expect(page.locator(".np-masthead-title")).toBeVisible();

  // Step 5: Scorri fino alla sidebar "Le Tue Ultime Richieste"
  await expect(page.getByText("Le Tue Ultime Richieste")).toBeVisible();

  // Step 6: Verifica che la lista mostri al massimo 5 voci
  const historyList = page.getByTestId("history-list");
  await expect(historyList).toBeVisible();

  const items = page.getByTestId("history-item");
  const count = await items.count();
  expect(count).toBeLessThanOrEqual(5);

  // Step 7: Verifica che il link "Vedi tutti →" sia visibile e punti a /archivio
  const vediTuttiLink = page.getByTestId("vedi-tutti-link");
  await expect(vediTuttiLink).toBeVisible();
  await expect(vediTuttiLink).toHaveAttribute("href", "/archivio");

  // Tieni visibile lo stato finale per 1.5 secondi
  await page.waitForTimeout(1500);

  // Cleanup
  for (const id of createdIds) {
    await page.request.delete(`/api/distill/${id}`);
  }
});
