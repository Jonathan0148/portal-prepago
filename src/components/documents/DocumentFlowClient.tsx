"use client";

import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import Typography from "@mui/material/Typography";
import { ErrorAlert } from "@/components/feedback/ErrorAlert";
import { SuccessAlert } from "@/components/feedback/SuccessAlert";
import { apiFetch, isApiError } from "@/lib/apiClient";
import { BFF_PATHS } from "@/constants/api";
import type {
  ApiErrorResponse,
  CertificateResponse,
  DocumentKind,
  PeriodsResponse,
} from "@/types/bff";

/** Descarga un PDF en base64 sin agregar una dependencia extra (reemplaza `downloadjs` del
 * frontend legacy por la API nativa del navegador). */
function downloadBase64Pdf(base64: string, filename: string) {
  const byteChars = atob(base64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const blob = new Blob([new Uint8Array(byteNumbers)], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function DocumentFlowClient({ kind, filePrefix }: { kind: DocumentKind; filePrefix: string }) {
  const [periods, setPeriods] = React.useState<string[] | null>(null);
  const [selectedPeriod, setSelectedPeriod] = React.useState("");
  const [loadingPeriods, setLoadingPeriods] = React.useState(true);
  const [downloading, setDownloading] = React.useState(false);
  const [apiError, setApiError] = React.useState<ApiErrorResponse | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  React.useEffect(() => {
    let active = true;
    async function loadPeriods() {
      setLoadingPeriods(true);
      const result = await apiFetch<PeriodsResponse>(BFF_PATHS.documentsPeriods, {
        method: "POST",
        body: JSON.stringify({ kind }),
      });
      if (!active) return;
      setLoadingPeriods(false);
      if (isApiError(result.data)) {
        setApiError(result.data);
        return;
      }
      setPeriods(result.data.periods);
    }
    void loadPeriods();
    return () => {
      active = false;
    };
  }, [kind]);

  async function handleDownload() {
    if (!selectedPeriod) return;
    setDownloading(true);
    setApiError(null);
    setSuccess(null);
    const result = await apiFetch<CertificateResponse>(BFF_PATHS.documentsCertificates, {
      method: "POST",
      body: JSON.stringify({ kind, period: selectedPeriod }),
    });
    setDownloading(false);

    if (isApiError(result.data)) {
      setApiError(result.data);
      return;
    }
    downloadBase64Pdf(result.data.documentBase64, `${filePrefix}-${selectedPeriod}.pdf`);
    setSuccess("Descarga iniciada.");
  }

  if (loadingPeriods) {
    return <CircularProgress size={24} aria-label="Cargando periodos disponibles" />;
  }

  if (apiError && !periods) {
    return <ErrorAlert error={apiError} />;
  }

  if (!periods || periods.length === 0) {
    return <Typography color="text.secondary">No existen periodos disponibles.</Typography>;
  }

  return (
    <Box sx={{ maxWidth: 360 }}>
      {apiError && <ErrorAlert error={apiError} />}
      {success && <SuccessAlert message={success} />}
      <TextField
        select
        label="Periodo"
        value={selectedPeriod}
        onChange={(event) => setSelectedPeriod(event.target.value)}
        sx={{ mb: 2 }}
      >
        {periods.map((period) => (
          <MenuItem key={period} value={period}>
            {period}
          </MenuItem>
        ))}
      </TextField>
      <Button variant="contained" fullWidth disabled={!selectedPeriod || downloading} onClick={() => void handleDownload()}>
        {downloading ? <CircularProgress size={22} color="inherit" /> : "Descargar"}
      </Button>
    </Box>
  );
}
