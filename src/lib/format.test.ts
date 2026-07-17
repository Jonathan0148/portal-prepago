import { describe, expect, it } from "vitest";
import { formatCurrency, maskEmail } from "./format";

describe("formatCurrency", () => {
  it("divide entre 100 y formatea como COP", () => {
    expect(formatCurrency(150000)).toContain("1.500");
  });

  it("formatea cero correctamente", () => {
    expect(formatCurrency(0)).toContain("0");
  });
});

describe("maskEmail", () => {
  it("enmascara el usuario dejando los primeros 2 caracteres visibles", () => {
    expect(maskEmail("juanperez@example.com")).toBe("ju*******@example.com");
  });

  it("devuelve el valor original si no hay arroba", () => {
    expect(maskEmail("no-es-un-correo")).toBe("no-es-un-correo");
  });
});
