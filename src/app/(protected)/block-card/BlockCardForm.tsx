"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import { useRouter } from "next/navigation";
import { useEffectiveCardNumber } from "@/hooks/useEffectiveCardNumber";
import { OtpGateDialog } from "@/components/feedback/OtpGateDialog";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { SuccessAlert } from "@/components/feedback/SuccessAlert";
import { apiFetch, isApiError } from "@/lib/apiClient";
import { BFF_PATHS } from "@/constants/api";
import { CARD_STATES } from "@/constants/cardStatus";
import type { ApiErrorResponse, OperationResponse } from "@/types/bff";

export function BlockCardForm({ cardNumberMasked }: { cardNumberMasked: string }) {
  const router = useRouter();
  const {
    needsManualEntry,
    manualCardNumber,
    setManualCardNumber,
    manualComplete,
    manualMatchesSession,
    effectiveCardNumber,
    confirmManualEntry,
  } = useEffectiveCardNumber(cardNumberMasked);

  const [pendingStateCode, setPendingStateCode] = React.useState<string | null>(null);
  const [apiError, setApiError] = React.useState<ApiErrorResponse | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const canProceed = !!effectiveCardNumber && (!manualComplete || manualMatchesSession);

  function requestBlock(stateCode: string) {
    setApiError(null);
    setSuccess(null);
    setPendingStateCode(stateCode);
  }

  async function handleOtpValidated() {
    if (!effectiveCardNumber || !pendingStateCode) return;
    confirmManualEntry();
    setSubmitting(true);
    const result = await apiFetch<OperationResponse>(BFF_PATHS.cardsStatus, {
      method: "PUT",
      body: JSON.stringify({ cardNumber: effectiveCardNumber, stateCode: pendingStateCode }),
    });
    setSubmitting(false);
    setPendingStateCode(null);

    if (isApiError(result.data)) {
      setApiError(result.data);
      return;
    }
    setSuccess(result.data.message || "La tarjeta fue bloqueada exitosamente.");
    router.refresh();
  }

  return (
    <Box>
      {apiError && <ErrorAlert error={apiError} />}
      {success && <SuccessAlert message={success} />}

      {needsManualEntry && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" sx={{ mb: 1 }}>
            Por seguridad, confirme su numero de tarjeta para continuar.
          </Typography>
          <TextField
            label="Numero de tarjeta"
            inputMode="numeric"
            slotProps={{ htmlInput: { maxLength: 16 } }}
            value={manualCardNumber}
            onChange={(event) => setManualCardNumber(event.target.value)}
            error={manualComplete && !manualMatchesSession}
            helperText={
              manualComplete && !manualMatchesSession
                ? "El numero no coincide con la tarjeta de la sesion activa"
                : undefined
            }
            sx={{ maxWidth: 320 }}
          />
        </Box>
      )}

      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Tarjeta terminada en {cardNumberMasked}. Seleccione el tipo de bloqueo.
      </Typography>

      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        <Button
          variant="contained"
          color="secondary"
          disabled={!canProceed}
          onClick={() => requestBlock(CARD_STATES.PREVENTIVE)}
        >
          Bloqueo preventivo
        </Button>
        <Button
          variant="contained"
          color="error"
          disabled={!canProceed}
          onClick={() => requestBlock(CARD_STATES.PERMANENT)}
        >
          Bloqueo permanente
        </Button>
      </Stack>

      {submitting && <CircularProgress size={20} sx={{ mt: 2 }} />}

      <OtpGateDialog
        open={pendingStateCode !== null}
        onClose={() => setPendingStateCode(null)}
        onValidated={handleOtpValidated}
      />
    </Box>
  );
}
