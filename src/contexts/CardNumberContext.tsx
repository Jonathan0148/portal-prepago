"use client";

import * as React from "react";

interface CardNumberContextValue {
  cardNumber: string | null;
  setCardNumber: (value: string) => void;
  clearCardNumber: () => void;
}

const CardNumberContext = React.createContext<CardNumberContextValue | null>(null);

/**
 * Numero completo de tarjeta: el BFF nunca lo devuelve despues del login (SessionResponse solo
 * trae cardNumberMasked), pero ChangeCardStatusRequest/ChangePinRequest lo exigen completo — el
 * BFF valida que coincida con cardNumberMasked antes de invocar el microservicio (mismo patron
 * que el frontend legacy, que lo mantenia solo en memoria de Redux durante la sesion).
 *
 * Deliberadamente en memoria (useState), NUNCA en localStorage/sessionStorage: se pierde en un
 * refresh completo, momento en el cual el formulario correspondiente debe pedirlo de nuevo.
 */
export function CardNumberProvider({ children }: { children: React.ReactNode }) {
  const [cardNumber, setCardNumberState] = React.useState<string | null>(null);

  const value = React.useMemo<CardNumberContextValue>(
    () => ({
      cardNumber,
      setCardNumber: setCardNumberState,
      clearCardNumber: () => setCardNumberState(null),
    }),
    [cardNumber],
  );

  return <CardNumberContext.Provider value={value}>{children}</CardNumberContext.Provider>;
}

export function useCardNumber(): CardNumberContextValue {
  const ctx = React.useContext(CardNumberContext);
  if (!ctx) {
    throw new Error("useCardNumber debe usarse dentro de CardNumberProvider");
  }
  return ctx;
}
