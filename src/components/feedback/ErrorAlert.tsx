import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";
import type { ApiErrorResponse } from "@/types/bff";

/**
 * Muestra siempre ApiErrorResponse.message (nunca detalles crudos, seccion 21 del prompt de
 * Fase 3.2) y conserva el correlationId visible para soporte.
 */
export function ErrorAlert({ error }: { error: ApiErrorResponse }) {
  return (
    <Alert severity="error" role="alert" data-testid="api-error-alert" sx={{ mb: 2 }}>
      <Typography variant="body2">{error.message}</Typography>
      <Typography variant="caption" color="text.secondary">
        Codigo de referencia: {error.correlationId}
      </Typography>
    </Alert>
  );
}
