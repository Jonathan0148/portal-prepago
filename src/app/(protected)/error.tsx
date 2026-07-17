"use client";

import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";

export default function ProtectedError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Box sx={{ p: 2 }}>
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={reset}>
            Reintentar
          </Button>
        }
      >
        Ocurrio un error inesperado al cargar esta seccion. Intente nuevamente.
      </Alert>
    </Box>
  );
}
