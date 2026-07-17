import { describe, expect, it } from "vitest";
import { changePinSchema } from "./changePin.schema";

describe("changePinSchema", () => {
  it("acepta un cambio de PIN valido", () => {
    const result = changePinSchema.safeParse({
      currentPin: "1111",
      newPin: "1234",
      confirmNewPin: "1234",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza si el PIN no tiene 4 digitos", () => {
    const result = changePinSchema.safeParse({
      currentPin: "1111",
      newPin: "123",
      confirmNewPin: "123",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza si la confirmacion no coincide con el PIN nuevo", () => {
    const result = changePinSchema.safeParse({
      currentPin: "1111",
      newPin: "1234",
      confirmNewPin: "9999",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("confirmNewPin"))).toBe(true);
    }
  });

  it("rechaza si un digito se repite mas de 2 veces", () => {
    const result = changePinSchema.safeParse({
      currentPin: "1111",
      newPin: "1112",
      confirmNewPin: "1112",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("newPin"))).toBe(true);
    }
  });

  it("acepta un digito repetido exactamente 2 veces", () => {
    const result = changePinSchema.safeParse({
      currentPin: "1111",
      newPin: "1122",
      confirmNewPin: "1122",
    });
    expect(result.success).toBe(true);
  });
});
