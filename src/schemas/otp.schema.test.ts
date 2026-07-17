import { describe, expect, it } from "vitest";
import { otpSchema, OTP_MAX_ATTEMPTS } from "./otp.schema";

describe("otpSchema", () => {
  it("acepta un codigo de 4 digitos", () => {
    expect(otpSchema.safeParse({ otpNumber: "1234" }).success).toBe(true);
  });

  it("rechaza codigos con menos de 4 digitos", () => {
    expect(otpSchema.safeParse({ otpNumber: "12" }).success).toBe(false);
  });

  it("rechaza codigos con letras", () => {
    expect(otpSchema.safeParse({ otpNumber: "12ab" }).success).toBe(false);
  });

  it("define el maximo de intentos en 3, igual que el frontend legacy", () => {
    expect(OTP_MAX_ATTEMPTS).toBe(3);
  });
});
