import { redirect } from "next/navigation";
import Grid from "@mui/material/Grid";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";
import { InfoCard } from "@/components/dashboard/InfoCard";
import { MovementsTable } from "@/components/dashboard/MovementsTable";
import { formatCurrency, maskEmail } from "@/lib/format";
import { CARD_STATE_LABELS, isCardBlocked } from "@/constants/cardStatus";
import { BlockedCardAlert } from "@/components/dashboard/BlockedCardAlert";

export const metadata = { title: "Inicio — Portal Prepago" };

export default async function DashboardPage() {
  const state = await requireSessionOrState();
  if (!state.authenticated) {
    redirect(ROUTES.login);
  }
  const { session } = state;

  return (
    <Box>
      <Typography variant="h5" component="h1" gutterBottom>
        Resumen de mi tarjeta
      </Typography>

      {isCardBlocked(session.cardStatusCode) && <BlockedCardAlert />}

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard label="Tarjeta" value={`**** **** **** ${session.cardNumberMasked}`} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard
            label="Estado"
            value={CARD_STATE_LABELS[session.cardStatusCode] ?? session.cardStatusCode}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard label="Saldo disponible" value={formatCurrency(session.amountAvailable)} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <InfoCard label="Correo" value={maskEmail(session.email)} />
        </Grid>
      </Grid>

      <Typography variant="h6" component="h2" gutterBottom>
        Movimientos recientes
      </Typography>
      <MovementsTable movements={session.movements} />
    </Box>
  );
}
