import { test, expect } from "@playwright/test";

/**
 * US-027 — Limitare a 5 i distillati recenti nella sidebar con link all'archivio
 *
 * Scenario 1: utente con 6 job vede 5 history-item e il link 'Vedi tutti'
 * Scenario 2: utente con 3 job vede 3 history-item e nessun link 'Vedi tutti'
 */

const email = process.env.TEST_USER_EMAIL;
const password = process.env.TEST_USER_PASSWORD;

async function signIn(page: import("@playwright/test").Page) {
  const res = await page.request.post("/api/auth/signin", {
    data: { email, password },
  });
  expect(res.ok()).toBeTruthy();
}

async function createJob(page: import("@playwright/test").Page, topic: string): Promise<string | null> {
  const res = await page.request.post("/api/distill", {
    data: { topic, tone: "neutro" },
  });
  if (!res.ok()) return null;
  const data = await res.json();
  return data.jobId ?? null;
}

async function deleteJob(page: import("@playwright/test").Page, jobId: string) {
  await page.request.delete(`/api/distill/${jobId}`);
}

test("US-027 scenario 1: utente con 6 job vede 5 history-item e il link Vedi tutti", async ({ page }) => {
  test.skip(!email || !password, "Richiede TEST_USER_EMAIL e TEST_USER_PASSWORD");

  await signIn(page);

  // Crea 6 job per garantire totalJobCount > 5
  const createdIds: string[] = [];
  for (let i = 1; i <= 6; i++) {
    const id = await createJob(page, `US-027 Test Sidebar Limit ${i}`);
    if (id) createdIds.push(id);
  }

  // Visita /distill
  await page.goto("/distill");
  await expect(page).toHaveURL(/\/distill/);

  // La lista storico deve essere visibile
  const historyList = page.getByTestId("history-list");
  await expect(historyList).toBeVisible();

  // Devono comparire al massimo 5 voci
  const items = page.getByTestId("history-item");
  const count = await items.count();
  expect(count).toBeLessThanOrEqual(5);

  // Deve comparire il link "Vedi tutti"
  const vediTuttiLink = page.getByTestId("vedi-tutti-link");
  await expect(vediTuttiLink).toBeVisible();
  await expect(vediTuttiLink).toHaveAttribute("href", "/archivio");

  // Cleanup
  for (const id of createdIds) {
    await deleteJob(page, id);
  }
});

test("US-027 scenario 2: utente con 3 job vede 3 history-item e nessun link Vedi tutti", async ({ page }) => {
  test.skip(!email || !password, "Richiede TEST_USER_EMAIL e TEST_USER_PASSWORD");

  await signIn(page);

  // Rimuovi tutti i job esistenti per avere uno stato pulito
  const listRes = await page.request.get("/api/distill");
  if (listRes.ok()) {
    const existingJobs: { id: string }[] = await listRes.json();
    for (const j of existingJobs) {
      await deleteJob(page, j.id);
    }
  }

  // Crea esattamente 3 job
  const createdIds: string[] = [];
  for (let i = 1; i <= 3; i++) {
    const id = await createJob(page, `US-027 Test Pochi Job ${i}`);
    if (id) createdIds.push(id);
  }

  // Visita /distill
  await page.goto("/distill");
  await expect(page).toHaveURL(/\/distill/);

  // La lista storico deve essere visibile con esattamente 3 voci
  const historyList = page.getByTestId("history-list");
  await expect(historyList).toBeVisible();

  const items = page.getByTestId("history-item");
  const count = await items.count();
  expect(count).toBe(createdIds.length);
  expect(count).toBeLessThanOrEqual(5);

  // Il link "Vedi tutti" NON deve comparire
  const vediTuttiLink = page.getByTestId("vedi-tutti-link");
  await expect(vediTuttiLink).not.toBeVisible();

  // Cleanup
  for (const id of createdIds) {
    await deleteJob(page, id);
  }
});
