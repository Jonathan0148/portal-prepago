/** Espejo de src/constants/cardStates.ts del frontend legacy. codigoTipoBloqueo/stateCode. */
export const CARD_STATES = {
  ACTIVE: "1",
  INACTIVE: "2",
  PREVENTIVE: "4",
  PERMANENT: "3",
} as const;

export const CARD_STATE_LABELS: Record<string, string> = {
  [CARD_STATES.ACTIVE]: "Activa",
  [CARD_STATES.INACTIVE]: "Inactiva",
  [CARD_STATES.PREVENTIVE]: "Bloqueo preventivo",
  [CARD_STATES.PERMANENT]: "Bloqueo permanente",
};

export function isCardBlocked(cardStatusCode: string): boolean {
  return cardStatusCode !== CARD_STATES.ACTIVE && cardStatusCode !== CARD_STATES.INACTIVE;
}
