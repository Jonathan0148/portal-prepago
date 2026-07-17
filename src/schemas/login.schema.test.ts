import { describe, expect, it } from "vitest";
import { loginSchema } from "./login.schema";

const validValues = {
  documentType: "01",
  documentNumber: "12345678",
  cardNumber: "1234567890123456",
  personalData: true,
  termsConditions: true,
};

describe("loginSchema", () => {
  it("acepta valores validos", () => {
    const result = loginSchema.safeParse(validValues);
    expect(result.success).toBe(true);
  });

  it("rechaza numero de documento con letras", () => {
    const result = loginSchema.safeParse({ ...validValues, documentNumber: "abc123" });
    expect(result.success).toBe(false);
  });

  it("rechaza numero de tarjeta que no tiene 16 digitos", () => {
    const result = loginSchema.safeParse({ ...validValues, cardNumber: "123" });
    expect(result.success).toBe(false);
  });

  it("rechaza tipo de documento vacio", () => {
    const result = loginSchema.safeParse({ ...validValues, documentType: "" });
    expect(result.success).toBe(false);
  });

  it("rechaza si no se acepta el tratamiento de datos personales", () => {
    const result = loginSchema.safeParse({ ...validValues, personalData: false });
    expect(result.success).toBe(false);
  });

  it("rechaza si no se aceptan los terminos y condiciones", () => {
    const result = loginSchema.safeParse({ ...validValues, termsConditions: false });
    expect(result.success).toBe(false);
  });
});
