import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

describe("POST /api/v1/session/logout (route handler)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("expira la cookie de sesion reenviando el Set-Cookie del BFF", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      status: 204,
      ok: true,
      headers: {
        getSetCookie: () => ["PORTAL_PREPAGO_SESSION=; Max-Age=0; Path=/api/v1"],
      },
      text: async () => "",
    } as unknown as Response);

    const request = new NextRequest("http://localhost:3000/api/v1/session/logout", {
      method: "POST",
      headers: { cookie: "PORTAL_PREPAGO_SESSION=opaque-token" },
    });

    const response = await POST(request);
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("funciona (no falla) aun sin cookie de sesion previa", async () => {
    vi.spyOn(global, "fetch").mockResolvedValue({
      status: 204,
      ok: true,
      headers: { getSetCookie: () => [] },
      text: async () => "",
    } as unknown as Response);

    const request = new NextRequest("http://localhost:3000/api/v1/session/logout", { method: "POST" });
    const response = await POST(request);
    expect(response.status).toBe(204);
  });
});
