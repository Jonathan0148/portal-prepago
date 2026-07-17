"use client";

import * as React from "react";
import { useCardNumber } from "@/contexts/CardNumberContext";

/**
 * Resuelve el numero completo de tarjeta necesario para operaciones sensibles (bloqueo, cambio
 * de PIN): si ya esta en memoria (context, poblado en el login) lo usa directamente; si no
 * (por ejemplo, tras un refresh completo del navegador que reinicia el estado en memoria), pide
 * reingreso manual y valida client-side que coincida con los ultimos 4 digitos de la sesion
 * (el BFF vuelve a validar esto mismo server-side antes de invocar el microservicio).
 */
export function useEffectiveCardNumber(cardNumberMasked: string) {
  const { cardNumber, setCardNumber } = useCardNumber();
  const [manualCardNumber, setManualCardNumber] = React.useState("");

  const manualComplete = manualCardNumber.length === 16;
  const manualMatchesSession = manualComplete && manualCardNumber.endsWith(cardNumberMasked);
  const effectiveCardNumber = cardNumber ?? (manualMatchesSession ? manualCardNumber : null);

  function confirmManualEntry() {
    if (manualMatchesSession) {
      setCardNumber(manualCardNumber);
    }
  }

  return {
    needsManualEntry: !cardNumber,
    manualCardNumber,
    setManualCardNumber: (value: string) => setManualCardNumber(value.replace(/\D/g, "")),
    manualComplete,
    manualMatchesSession,
    effectiveCardNumber,
    confirmManualEntry,
  };
}
