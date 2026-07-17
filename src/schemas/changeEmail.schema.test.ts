import { describe, expect, it } from "vitest";
import { changeEmailSchema } from "./changeEmail.schema";

describe("changeEmailSchema", () => {
  it("acepta un cambio de correo valido", () => {
    const result = changeEmailSchema.safeParse({
      currentEmail: "old@example.com",
      newEmail: "new@example.com",
      confirmEmail: "new@example.com",
    });
    expect(result.success).toBe(true);
  });

  it("rechaza correo con formato invalido", () => {
    const result = changeEmailSchema.safeParse({
      currentEmail: "old@example.com",
      newEmail: "not-an-email",
      confirmEmail: "not-an-email",
    });
    expect(result.success).toBe(false);
  });

  it("rechaza si la confirmacion no coincide", () => {
    const result = changeEmailSchema.safeParse({
      currentEmail: "old@example.com",
      newEmail: "new@example.com",
      confirmEmail: "different@example.com",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("confirmEmail"))).toBe(true);
    }
  });

  it("rechaza si el correo nuevo es igual al actual", () => {
    const result = changeEmailSchema.safeParse({
      currentEmail: "same@example.com",
      newEmail: "same@example.com",
      confirmEmail: "same@example.com",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((issue) => issue.path.includes("newEmail"))).toBe(true);
    }
  });
});
