import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";

/**
 * Marca explicita de "implementado pero deshabilitado" (seccion 9 del prompt de Fase 3.2):
 * igual que en el frontend legacy (App.tsx tiene esta ruta comentada), la funcionalidad existe
 * y funciona (BFF y UI implementados) pero permanece apagada por PORTAL_FEATURE_DOCUMENTS_ENABLED.
 */
export function FeatureDisabledNotice({ featureName }: { featureName: string }) {
  return (
    <Alert severity="info">
      <Typography variant="body2">
        La funcionalidad de {featureName} esta implementada pero permanece deshabilitada en este
        ambiente, igual que en la version anterior del portal. Contacte al equipo si necesita
        habilitarla.
      </Typography>
    </Alert>
  );
}
