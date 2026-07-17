"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Box from "@mui/material/Box";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import { changeEmailSchema, type ChangeEmailFormValues } from "@/schemas/changeEmail.schema";
import { OtpGateDialog } from "@/components/feedback/OtpGateDialog";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { SuccessAlert } from "@/components/feedback/SuccessAlert";
import { apiFetch, isApiError } from "@/lib/apiClient";
import { BFF_PATHS } from "@/constants/api";
import type { ApiErrorResponse, OperationResponse } from "@/types/bff";

export function EmailChangeForm({ currentEmail }: { currentEmail: string }) {
  const router = useRouter();
  const [pendingValues, setPendingValues] = React.useState<ChangeEmailFormValues | null>(null);
  const [apiError, setApiError] = React.useState<ApiErrorResponse | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ChangeEmailFormValues>({
    resolver: zodResolver(changeEmailSchema),
    defaultValues: { currentEmail, newEmail: "", confirmEmail: "" },
  });

  function onSubmit(values: ChangeEmailFormValues) {
    setApiError(null);
    setSuccess(null);
    setPendingValues(values);
  }

  async function handleOtpValidated() {
    if (!pendingValues) return;
    setSubmitting(true);
    const result = await apiFetch<OperationResponse>(BFF_PATHS.accountsEmail, {
      method: "PUT",
      body: JSON.stringify({
        currentEmail: pendingValues.currentEmail,
        newEmail: pendingValues.newEmail,
      }),
    });
    setSubmitting(false);
    setPendingValues(null);

    if (isApiError(result.data)) {
      setApiError(result.data);
      return;
    }
    setSuccess(result.data.message || "El correo fue actualizado exitosamente.");
    reset({ currentEmail: pendingValues.newEmail, newEmail: "", confirmEmail: "" });
    router.refresh();
  }

  return (
    <Box>
      {apiError && <ErrorAlert error={apiError} />}
      {success && <SuccessAlert message={success} />}

      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ maxWidth: 400 }}>
        <TextField
          label="Correo actual"
          type="email"
          error={!!errors.currentEmail}
          helperText={errors.currentEmail?.message}
          sx={{ mb: 2 }}
          {...register("currentEmail")}
        />
        <TextField
          label="Correo nuevo"
          type="email"
          error={!!errors.newEmail}
          helperText={errors.newEmail?.message}
          sx={{ mb: 2 }}
          {...register("newEmail")}
        />
        <TextField
          label="Confirmar correo nuevo"
          type="email"
          error={!!errors.confirmEmail}
          helperText={errors.confirmEmail?.message}
          sx={{ mb: 2 }}
          {...register("confirmEmail")}
        />
        <Button type="submit" variant="contained" fullWidth disabled={submitting}>
          {submitting ? <CircularProgress size={22} color="inherit" /> : "Cambiar correo"}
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
