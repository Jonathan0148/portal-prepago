"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import { loginSchema, type LoginFormValues } from "@/schemas/login.schema";
import { DOCUMENT_TYPES } from "@/constants/documentTypes";
import { ROUTES } from "@/constants/routes";
import { apiFetch, isApiError } from "@/lib/apiClient";
import { BFF_PATHS } from "@/constants/api";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { useCardNumber } from "@/contexts/CardNumberContext";
import type { ApiErrorResponse, SessionResponse } from "@/types/bff";

export function LoginForm() {
  const router = useRouter();
  const { setCardNumber } = useCardNumber();
  const [submitting, setSubmitting] = React.useState(false);
  const [apiError, setApiError] = React.useState<ApiErrorResponse | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      documentType: "",
      documentNumber: "",
      cardNumber: "",
      personalData: false,
      termsConditions: false,
    },
  });

  async function onSubmit(values: LoginFormValues) {
    setSubmitting(true);
    setApiError(null);
    const { personalData: _personalData, termsConditions: _termsConditions, ...payload } = values;
    const result = await apiFetch<SessionResponse>(BFF_PATHS.sessionLogin, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    setSubmitting(false);

    if (isApiError(result.data)) {
      setApiError(result.data);
      return;
    }
    setCardNumber(payload.cardNumber);
    router.push(ROUTES.dashboard);
    router.refresh();
  }

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      {apiError && <ErrorAlert error={apiError} />}

      <TextField
        select
        label="Tipo de documento"
        defaultValue=""
        slotProps={{ select: { native: true } }}
        error={!!errors.documentType}
        helperText={errors.documentType?.message}
        sx={{ mb: 2 }}
        {...register("documentType")}
      >
        <option value="" disabled />
        {DOCUMENT_TYPES.map((option) => (
          <option key={option.id} value={option.id}>
            {option.description}
          </option>
        ))}
      </TextField>

      <TextField
        label="Numero de documento"
        inputMode="numeric"
        error={!!errors.documentNumber}
        helperText={errors.documentNumber?.message}
        sx={{ mb: 2 }}
        {...register("documentNumber")}
      />

      <TextField
        label="Numero de tarjeta"
        inputMode="numeric"
        slotProps={{ htmlInput: { maxLength: 16 } }}
        error={!!errors.cardNumber}
        helperText={errors.cardNumber?.message}
        sx={{ mb: 1 }}
        {...register("cardNumber")}
      />

      <FormControlLabel
        control={<Checkbox {...register("personalData")} />}
        label="Acepto el Tratamiento de Datos Personales"
      />
      {errors.personalData && (
        <Box sx={{ color: "error.main", fontSize: 12, mb: 1 }}>{errors.personalData.message}</Box>
      )}

      <FormControlLabel
        control={<Checkbox {...register("termsConditions")} />}
        label="Acepto los Terminos y Condiciones"
      />
      {errors.termsConditions && (
        <Box sx={{ color: "error.main", fontSize: 12, mb: 1 }}>
          {errors.termsConditions.message}
        </Box>
      )}

      <Button
        type="submit"
        variant="contained"
        color="primary"
        fullWidth
        disabled={submitting}
        sx={{ mt: 2 }}
      >
        {submitting ? <CircularProgress size={22} color="inherit" /> : "Ingresar"}
      </Button>
    </Box>
  );
}
