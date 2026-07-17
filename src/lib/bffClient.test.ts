import { afterEach, describe, expect, it, vi } from "vitest";
import { callBff } from "./bffClient";

function jsonResponse(status: number, body: unknown, setCookies: string[] = []) {
  return {
    status,
    ok: status >= 200 && status < 300,
    headers: {
      getSetCookie: () => setCookies,
    },
    text: async () => JSON.stringify(body),
  } as unknown as Response;
}

describe("callBff", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("propaga status, cuerpo y Set-Cookie de una respuesta exitosa (login)", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue(
      jsonResponse(200, { authenticated: true }, ["PORTAL_PREPAGO_SESSION=abc; HttpOnly"]),
    );

    const result = await callBff({
      method: "POST",
      path: "/api/v1/session/login",
      correlationId: "corr-1",
      body: { documentType: "01" },
    });

    expect(result.status).toBe(200);
    expect(result.ok).toBe(true);
    expect(result.setCookieHeaders).toEqual(["PORTAL_PREPAGO_SESSION=abc; HttpOnly"]);
  });

  it("produce una sola llamada a fetch por invocacion", async () => {
    const fetchSpy = vi.spyOn(global, "fetch").mockResolvedValue(jsonResponse(400, { code: "PORTAL-400" }));

    await callBff({ method: "POST", path: "/api/v1/session/login", correlationId: "corr-1", body: {} });

    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("traduce un AbortError (timeout) a un ApiErrorResponse 504 sin llamar de nuevo", async () => {
    vi.spyOn(global, "fetch").mockImplementation(() => {
      const error = new Error("The operation was aborted");
      error.name = "AbortError";
      return Promise.reject(error);
    });

    const result = await callBff({ method: "GET", path: "/api/v1/session", correlationId: "corr-2" });

    expect(result.status).toBe(504);
    expect(result.ok).toBe(false);
    expect((result.body as { code: string }).code).toBe("PORTAL-504");
    expect((result.body as { correlationId: string }).correlationId).toBe("corr-2");
  });

  it("traduce un fallo de conectividad a un ApiErrorResponse 503", async () => {
    vi.spyOn(global, "fetch").mockRejectedValue(new TypeError("fetch failed"));

    const result = await callBff({ method: "GET", path: "/api/v1/session", correlationId: "corr-3" });

    expect(result.status).toBe(503);
    expect((result.body as { code: string }).code).toBe("PORTAL-503");
  });

  it("no expone detalles internos cuando el cuerpo no es JSON valido", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      status: 200,
      ok: true,
      headers: { getSetCookie: () => [] },
      text: async () => "<html>not json</html>",
    } as unknown as Response);

    const result = await callBff({ method: "GET", path: "/api/v1/session", correlationId: "corr-4" });

    expect(result.status).toBe(502);
    expect((result.body as { message: string }).message).not.toContain("<html>");
  });
});
