import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

function mockFetchOnce(status: number, body: unknown, setCookies: string[] = []) {
  vi.spyOn(global, "fetch").mockResolvedValue({
    status,
    ok: status >= 200 && status < 300,
    headers: { getSetCookie: () => setCookies },
    text: async () => JSON.stringify(body),
  } as unknown as Response);
}

describe("POST /api/v1/session/login (route handler)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("login exitoso: propaga el Set-Cookie del BFF y el body de SessionResponse", async () => {
    mockFetchOnce(200, { authenticated: true, cardNumberMasked: "3456" }, [
      "PORTAL_PREPAGO_SESSION=opaque; HttpOnly; Path=/api/v1",
    ]);

    const request = new NextRequest("http://localhost:3000/api/v1/session/login", {
      method: "POST",
      body: JSON.stringify({ documentType: "01", documentNumber: "123", cardNumber: "1234567890123456" }),
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.authenticated).toBe(true);
    expect(response.headers.get("set-cookie")).toContain("PORTAL_PREPAGO_SESSION=opaque");
  });

  it("login con body invalido (no JSON) responde 400 sin llamar al BFF", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");

    const request = new NextRequest("http://localhost:3000/api/v1/session/login", {
      method: "POST",
      body: "esto no es json",
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("login rechazado por el BFF (400) preserva el mensaje seguro", async () => {
    mockFetchOnce(400, {
      code: "PORTAL-400",
      message: "La solicitud no cumple con el formato esperado.",
      correlationId: "corr-x",
      timestamp: new Date().toISOString(),
    });

    const request = new NextRequest("http://localhost:3000/api/v1/session/login", {
      method: "POST",
      body: JSON.stringify({ documentType: "", documentNumber: "abc", cardNumber: "1" }),
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.code).toBe("PORTAL-400");
  });

  it("conserva el correlation id entrante en la respuesta", async () => {
    mockFetchOnce(200, { authenticated: true });

    const request = new NextRequest("http://localhost:3000/api/v1/session/login", {
      method: "POST",
      headers: { "X-Correlation-ID": "incoming-correlation-id" },
      body: JSON.stringify({ documentType: "01", documentNumber: "123", cardNumber: "1234567890123456" }),
    });

    const response = await POST(request);
    expect(response.headers.get("X-Correlation-ID")).toBe("incoming-correlation-id");
  });

  it("un timeout del BFF produce una sola llamada y responde 504", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockImplementation(() => {
      const error = new Error("aborted");
      error.name = "AbortError";
      return Promise.reject(error);
    });

    const request = new NextRequest("http://localhost:3000/api/v1/session/login", {
      method: "POST",
      body: JSON.stringify({ documentType: "01", documentNumber: "123", cardNumber: "1234567890123456" }),
    });

    const response = await POST(request);
    expect(response.status).toBe(504);
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});
