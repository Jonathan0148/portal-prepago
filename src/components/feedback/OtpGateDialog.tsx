"use client";

import * as React from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import CircularProgress from "@mui/material/CircularProgress";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { otpSchema, OTP_MAX_ATTEMPTS, type OtpFormValues } from "@/schemas/otp.schema";
import { apiFetch, isApiError } from "@/lib/apiClient";
import { BFF_PATHS } from "@/constants/api";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import type { ApiErrorResponse, GenerateOtpResponse, ValidateOtpResponse } from "@/types/bff";

/**
 * Dialogo compartido de validacion OTP (equivalente a OTPModal.tsx del legacy): genera el
 * codigo al abrir, permite hasta OTP_MAX_ATTEMPTS intentos y solo entonces exige reenvio. El
 * "idOtp" solo se conserva en memoria del componente (nunca en localStorage/sessionStorage).
 */
export function OtpGateDialog({
  open,
  onClose,
  onValidated,
}: {
  open: boolean;
  onClose: () => void;
  onValidated: () => void | Promise<void>;
}) {
  const [idOtp, setIdOtp] = React.useState<string | null>(null);
  const [attemptsLeft, setAttemptsLeft] = React.useState(OTP_MAX_ATTEMPTS);
  const [generating, setGenerating] = React.useState(false);
  const [validating, setValidating] = React.useState(false);
  const [apiError, setApiError] = React.useState<ApiErrorResponse | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<OtpFormValues>({ resolver: zodResolver(otpSchema) });

  const requestOtp = React.useCallback(async () => {
    setGenerating(true);
    setApiError(null);
    const result = await apiFetch<GenerateOtpResponse>(BFF_PATHS.otpGenerate, { method: "POST" });
    setGenerating(false);
    if (result.ok && !isApiError(result.data)) {
      setIdOtp(result.data.idOtp);
      setAttemptsLeft(OTP_MAX_ATTEMPTS);
    } else if (isApiError(result.data)) {
      setApiError(result.data);
    }
  }, []);

  React.useEffect(() => {
    if (open) {
      reset();
      void requestOtp();
    } else {
      setIdOtp(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  async function onSubmit(values: OtpFormValues) {
    if (!idOtp) return;
    setValidating(true);
    setApiError(null);
    const result = await apiFetch<ValidateOtpResponse>(BFF_PATHS.otpValidate, {
      method: "POST",
      body: JSON.stringify({ idOtp, otpNumber: values.otpNumber }),
    });
    setValidating(false);

    if (isApiError(result.data)) {
      setApiError(result.data);
      return;
    }
    if (result.data.valid) {
      await onValidated();
      return;
    }
    const remaining = attemptsLeft - 1;
    setAttemptsLeft(remaining);
    if (remaining <= 0) {
      setApiError({
        code: "PORTAL-401-03",
        message: "Agoto los intentos disponibles. Solicite un nuevo codigo.",
        correlationId: "",
        timestamp: new Date().toISOString(),
      });
    }
  }

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Validacion de codigo OTP</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          {apiError && <ErrorAlert error={apiError} />}
          <Typography variant="body2" sx={{ mb: 2 }}>
            Ingrese el codigo de 4 digitos enviado a su celular registrado.
          </Typography>
          {generating ? (
            <CircularProgress size={24} aria-label="Generando codigo" />
          ) : (
            <TextField
              label="Codigo OTP"
              inputMode="numeric"
              autoFocus
              slotProps={{ htmlInput: { maxLength: 4 } }}
              error={!!errors.otpNumber}
              helperText={errors.otpNumber?.message}
              {...register("otpNumber")}
            />
          )}
          <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
            Intentos restantes: {attemptsLeft}
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => void requestOtp()} disabled={generating}>
            Reenviar codigo
          </Button>
          <Button onClick={onClose}>Cancelar</Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!idOtp || validating || attemptsLeft <= 0}
          >
            {validating ? <CircularProgress size={20} color="inherit" /> : "Validar"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
