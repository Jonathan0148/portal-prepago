import { redirect } from "next/navigation";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";
import { LoginForm } from "@/app/login/LoginForm";

export const metadata = { title: "Iniciar sesion — Portal Prepago" };

export default async function LoginPage() {
  const state = await requireSessionOrState();
  if (state.authenticated) {
    redirect(ROUTES.dashboard);
  }

  return (
    <Box
      component="main"
      sx={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "primary.main",
        p: 2,
      }}
    >
      <Paper elevation={4} sx={{ maxWidth: 420, width: "100%", p: 4 }}>
        <Typography variant="h5" component="h1" gutterBottom color="primary">
          Portal Prepago
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Ingrese sus datos para consultar su tarjeta prepago.
        </Typography>
        <LoginForm />
      </Paper>
    </Box>
  );
}
