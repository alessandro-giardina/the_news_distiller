/**
 * @jest-environment node
 */

const mockGetCurrentUser = jest.fn();

jest.mock("@/lib/auth", () => ({
  getCurrentUser: mockGetCurrentUser,
}));

const mockFindUnique = jest.fn();

jest.mock("@/lib/prisma", () => ({
  prisma: {
    distillJob: {
      findUnique: mockFindUnique,
    },
  },
}));

jest.mock("@react-pdf/renderer", () => ({
  renderToStream: jest.fn(),
  Font: { register: jest.fn() },
  Document: () => null,
  Page: () => null,
  Text: () => null,
  View: () => null,
  StyleSheet: { create: (s: unknown) => s },
}));

jest.mock("@/components/pdf/DistillPDFDocument", () => ({
  DistillPDFDocument: () => null,
}));

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  createElement: jest.fn(() => ({ type: "mock", props: {} })),
}));

import { renderToStream } from "@react-pdf/renderer";
import { GET } from "../../src/app/api/distill/[id]/pdf/route";

const mockRenderToStream = renderToStream as jest.Mock;

const mockUser = { id: "user-1", email: "test@example.com" };

const mockJob = {
  id: "job-1",
  userId: "user-1",
  topic: "Test Topic",
  tone: "Analitico",
  status: "DONE",
  updatedAt: new Date("2026-06-22"),
  result: { summary: "Sintesi test.", positions: [], sources: [] },
};

describe("GET /api/distill/[id]/pdf", () => {
  beforeEach(() => {
    mockGetCurrentUser.mockReset();
    mockFindUnique.mockReset();
    mockRenderToStream.mockReset();
  });

  it("restituisce 401 se l'utente non è autenticato", async () => {
    mockGetCurrentUser.mockResolvedValue(null);

    const response = await GET(new Request("http://localhost/api/distill/job-1/pdf"), {
      params: Promise.resolve({ id: "job-1" }),
    });

    expect(response.status).toBe(401);
    expect(mockFindUnique).not.toHaveBeenCalled();
  });

  it("restituisce 404 se il job non esiste", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    mockFindUnique.mockResolvedValue(null);

    const response = await GET(new Request("http://localhost/api/distill/job-999/pdf"), {
      params: Promise.resolve({ id: "job-999" }),
    });

    expect(response.status).toBe(404);
  });

  it("restituisce 404 se il job appartiene a un altro utente", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    mockFindUnique.mockResolvedValue({ ...mockJob, userId: "user-99" });

    const response = await GET(new Request("http://localhost/api/distill/job-1/pdf"), {
      params: Promise.resolve({ id: "job-1" }),
    });

    expect(response.status).toBe(404);
  });

  it("restituisce 404 se il job è in stato PENDING", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    mockFindUnique.mockResolvedValue({ ...mockJob, status: "PENDING" });

    const response = await GET(new Request("http://localhost/api/distill/job-1/pdf"), {
      params: Promise.resolve({ id: "job-1" }),
    });

    expect(response.status).toBe(404);
  });

  it("restituisce 404 se il job è in stato RUNNING", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    mockFindUnique.mockResolvedValue({ ...mockJob, status: "RUNNING" });

    const response = await GET(new Request("http://localhost/api/distill/job-1/pdf"), {
      params: Promise.resolve({ id: "job-1" }),
    });

    expect(response.status).toBe(404);
  });

  it("restituisce 404 se il job è in stato FAILED", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    mockFindUnique.mockResolvedValue({ ...mockJob, status: "FAILED" });

    const response = await GET(new Request("http://localhost/api/distill/job-1/pdf"), {
      params: Promise.resolve({ id: "job-1" }),
    });

    expect(response.status).toBe(404);
  });

  it("restituisce 200 con Content-Type application/pdf per job DONE e owner corretto", async () => {
    mockGetCurrentUser.mockResolvedValue(mockUser);
    mockFindUnique.mockResolvedValue(mockJob);

    const { Readable } = require("stream");
    mockRenderToStream.mockResolvedValue(Readable.from(["%PDF-mock"]));

    const response = await GET(new Request("http://localhost/api/distill/job-1/pdf"), {
      params: Promise.resolve({ id: "job-1" }),
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("application/pdf");
    expect(response.headers.get("Content-Disposition")).toContain("attachment");
  });
});
