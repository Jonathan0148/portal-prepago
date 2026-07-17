import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET } from "./route";

function mockFetchOnce(status: number, body: unknown) {
  vi.spyOn(global, "fetch").mockResolvedValue({
    status,
    ok: status >= 200 && status < 300,
    headers: { getSetCookie: () => [] },
    text: async () => JSON.stringify(body),
  } as unknown as Response);
}

describe("GET /api/v1/session (route handler)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sin cookie de sesion, igualmente reenvia la solicitud (el BFF decide 401)", async () => {
    mockFetchOnce(401, {
      code: "PORTAL-401-01",
      message: "No existe una sesion activa para esta solicitud.",
      correlationId: "corr-1",
      timestamp: new Date().toISOString(),
    });

    const request = new NextRequest("http://localhost:3000/api/v1/session");
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.code).toBe("PORTAL-401-01");
  });

  it("con cookie de sesion valida, reenvia solo la cookie de sesion al BFF", async () => {
    const fetchSpy = vi
      .spyOn(global, "fetch")
      .mockResolvedValue({
        status: 200,
        ok: true,
        headers: { getSetCookie: () => [] },
        text: async () => JSON.stringify({ authenticated: true }),
      } as unknown as Response);

    const request = new NextRequest("http://localhost:3000/api/v1/session", {
      headers: { cookie: "PORTAL_PREPAGO_SESSION=opaque-token; otherCookie=should-not-be-forwarded" },
    });

    await GET(request);

    const [, init] = fetchSpy.mock.calls[0] as [string, RequestInit];
    const headers = init.headers as Record<string, string>;
    expect(headers["Cookie"]).toBe("PORTAL_PREPAGO_SESSION=opaque-token");
  });

  it("una sesion expirada (401 del BFF) se propaga tal cual", async () => {
    mockFetchOnce(401, {
      code: "PORTAL-401-02",
      message: "La sesion ha expirado, inicie sesion nuevamente.",
      correlationId: "corr-2",
      timestamp: new Date().toISOString(),
    });

    const request = new NextRequest("http://localhost:3000/api/v1/session", {
      headers: { cookie: "PORTAL_PREPAGO_SESSION=expired-token" },
    });
    const response = await GET(request);
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.code).toBe("PORTAL-401-02");
  });

  it("produce una sola llamada al BFF por solicitud", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue({
      status: 200,
      ok: true,
      headers: { getSetCookie: () => [] },
      text: async () => JSON.stringify({ authenticated: true }),
    } as unknown as Response);

    const request = new NextRequest("http://localhost:3000/api/v1/session", {
      headers: { cookie: "PORTAL_PREPAGO_SESSION=opaque-token" },
    });
    await GET(request);

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
