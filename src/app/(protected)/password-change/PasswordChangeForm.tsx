"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import { changePinSchema, type ChangePinFormValues } from "@/schemas/changePin.schema";
import { useEffectiveCardNumber } from "@/hooks/useEffectiveCardNumber";
import { OtpGateDialog } from "@/components/feedback/OtpGateDialog";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { SuccessAlert } from "@/components/feedback/SuccessAlert";
import { apiFetch, isApiError } from "@/lib/apiClient";
import { BFF_PATHS } from "@/constants/api";
import type { ApiErrorResponse, OperationResponse } from "@/types/bff";

/** Evita copiar/pegar en los campos de PIN, igual que PasswordChangeForm.tsx (legacy). */
function preventCopyPaste(event: React.ClipboardEvent) {
  event.preventDefault();
}

export function PasswordChangeForm({ cardNumberMasked }: { cardNumberMasked: string }) {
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

  const [pendingValues, setPendingValues] = React.useState<ChangePinFormValues | null>(null);
  const [apiError, setApiError] = React.useState<ApiErrorResponse | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangePinFormValues>({ resolver: zodResolver(changePinSchema) });

  function onSubmit(values: ChangePinFormValues) {
    setApiError(null);
    setSuccess(null);
    setPendingValues(values);
  }

  async function handleOtpValidated() {
    if (!effectiveCardNumber || !pendingValues) return;
    confirmManualEntry();
    setSubmitting(true);
    const result = await apiFetch<OperationResponse>(BFF_PATHS.cardsPin, {
      method: "PUT",
      body: JSON.stringify({
        cardNumber: effectiveCardNumber,
        currentPin: pendingValues.currentPin,
        newPin: pendingValues.newPin,
      }),
    });
    setSubmitting(false);
    setPendingValues(null);

    if (isApiError(result.data)) {
      setApiError(result.data);
      return;
    }
    setSuccess(result.data.message || "La clave fue actualizada exitosamente.");
    reset();
    router.refresh();
  }

  const canSubmit = !!effectiveCardNumber && (!manualComplete || manualMatchesSession);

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
            sx={{ maxWidth: 320, mb: 2 }}
          />
        </Box>
      )}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ maxWidth: 360 }}>
        <TextField
          label="Clave actual"
          type="password"
          inputMode="numeric"
          slotProps={{ htmlInput: { maxLength: 4 } }}
          onCopy={preventCopyPaste}
          onPaste={preventCopyPaste}
          error={!!errors.currentPin}
          helperText={errors.currentPin?.message}
          sx={{ mb: 2 }}
          {...register("currentPin")}
        />
        <TextField
          label="Clave nueva"
          type="password"
          inputMode="numeric"
          slotProps={{ htmlInput: { maxLength: 4 } }}
          onCopy={preventCopyPaste}
          onPaste={preventCopyPaste}
          error={!!errors.newPin}
          helperText={errors.newPin?.message}
          sx={{ mb: 2 }}
          {...register("newPin")}
        />
        <TextField
          label="Confirmar clave nueva"
          type="password"
          inputMode="numeric"
          slotProps={{ htmlInput: { maxLength: 4 } }}
          onCopy={preventCopyPaste}
          onPaste={preventCopyPaste}
          error={!!errors.confirmNewPin}
          helperText={errors.confirmNewPin?.message}
          sx={{ mb: 2 }}
          {...register("confirmNewPin")}
        />
        <Button type="submit" variant="contained" fullWidth disabled={!canSubmit || submitting}>
          {submitting ? <CircularProgress size={22} color="inherit" /> : "Cambiar clave"}
        </Button>
      </Box>

      <OtpGateDialog
        open={pendingValues !== null}
        onClose={() => setPendingValues(null)}
        onValidated={handleOtpValidated}
      />
    </Box>
  );
}
