import { describe, expect, it } from "vitest";
import { buildCookieHeaderFromRaw, buildCookieHeaderFromValue } from "./sessionCookie";

describe("buildCookieHeaderFromRaw", () => {
  it("extrae solo la cookie de sesion de un header con varias cookies", () => {
    const raw = "otherCookie=abc; PORTAL_PREPAGO_SESSION=opaque-token; another=xyz";
    expect(buildCookieHeaderFromRaw(raw)).toBe("PORTAL_PREPAGO_SESSION=opaque-token");
  });

  it("devuelve null si la cookie de sesion no esta presente", () => {
    expect(buildCookieHeaderFromRaw("otherCookie=abc")).toBeNull();
  });

  it("devuelve null si el header es null o vacio", () => {
    expect(buildCookieHeaderFromRaw(null)).toBeNull();
    expect(buildCookieHeaderFromRaw("")).toBeNull();
  });
});

describe("buildCookieHeaderFromValue", () => {
  it("construye el header Cookie a partir del valor", () => {
    expect(buildCookieHeaderFromValue("opaque-token")).toBe("PORTAL_PREPAGO_SESSION=opaque-token");
  });

  it("devuelve null si no hay valor", () => {
    expect(buildCookieHeaderFromValue(undefined)).toBeNull();
  });
});
