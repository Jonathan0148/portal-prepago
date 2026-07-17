import { describe, expect, it } from "vitest";
import { resolveCorrelationId, correlationHeaderName } from "./correlation";

describe("resolveCorrelationId", () => {
  it("reutiliza un correlation id entrante con formato valido", () => {
    const incoming = "abc123-correlation-id";
    expect(resolveCorrelationId(incoming)).toBe(incoming);
  });

  it("genera uno nuevo si no viene ninguno", () => {
    const generated = resolveCorrelationId(null);
    expect(generated).toBeTruthy();
    expect(generated.length).toBeGreaterThanOrEqual(8);
  });

  it("genera uno nuevo si el entrante tiene formato invalido (muy corto)", () => {
    const generated = resolveCorrelationId("abc");
    expect(generated).not.toBe("abc");
  });

  it("genera uno nuevo si el entrante contiene caracteres no permitidos", () => {
    const generated = resolveCorrelationId("not valid! id###");
    expect(generated).not.toBe("not valid! id###");
  });
});

describe("correlationHeaderName", () => {
  it("expone el nombre de header configurado", () => {
    expect(correlationHeaderName()).toBe("X-Correlation-ID");
  });
});
