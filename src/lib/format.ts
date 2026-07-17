/**
 * Espejo de formatCurrency en src/lib/utils.ts del frontend legacy: el BFF entrega
 * amountAvailable en centavos (dividir entre 100) formateado como COP es-CO.
 */
export function formatCurrency(amountInCents: number): string {
  const value = amountInCents / 100;
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(value);
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain || !user) return email;
  const visible = user.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(user.length - 2, 1))}@${domain}`;
}
