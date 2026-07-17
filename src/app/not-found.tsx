import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        p: 2,
        textAlign: "center",
      }}
    >
      <Typography variant="h4" component="h1">
        Pagina no encontrada
      </Typography>
      <Typography variant="body1" color="text.secondary">
        La pagina que busca no existe o fue movida.
      </Typography>
      <Button component={Link} href={ROUTES.login} variant="contained">
        Ir al inicio de sesion
      </Button>
    </Box>
  );
}
