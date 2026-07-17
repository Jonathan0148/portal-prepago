import { afterEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

/**
 * PORTAL_FEATURE_DOCUMENTS_ENABLED se fija en "false" en vitest.setup.ts (antes de que
 * cualquier modulo de prueba importe src/lib/env.ts, que congela el valor al cargarse) — este
 * es exactamente el estado por defecto que debe tener el proyecto (funcionalidad deshabilitada).
 */
describe("POST /api/v1/documents/periods (route handler)", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("responde 404 sin llamar al BFF cuando la funcionalidad esta deshabilitada", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");

    const request = new NextRequest("http://localhost:3000/api/v1/documents/periods", {
      method: "POST",
      headers: { cookie: "PORTAL_PREPAGO_SESSION=opaque-token" },
      body: JSON.stringify({ kind: "STATEMENT" }),
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.message).not.toContain("stack");
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
