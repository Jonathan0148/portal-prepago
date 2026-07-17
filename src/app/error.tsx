"use client";

import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="es">
      <body>
        <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "100dvh", p: 2 }}>
          <Alert
            severity="error"
            action={
              <Button color="inherit" size="small" onClick={reset}>
                Reintentar
              </Button>
            }
          >
            Ocurrio un error inesperado en la aplicacion.
          </Alert>
        </Box>
      </body>
    </html>
  );
}
