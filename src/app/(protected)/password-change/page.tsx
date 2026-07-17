import { redirect } from "next/navigation";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";
import { CARD_STATES, isCardBlocked } from "@/constants/cardStatus";
import { BlockedCardAlert } from "@/components/dashboard/BlockedCardAlert";
import { PasswordChangeForm } from "@/app/(protected)/password-change/PasswordChangeForm";

export const metadata = { title: "Cambio de clave — Portal Prepago" };

export default async function PasswordChangePage() {
  const state = await requireSessionOrState();
  if (!state.authenticated) {
    redirect(ROUTES.login);
  }
  const { session } = state;
  const isActivation = session.cardStatusCode === CARD_STATES.INACTIVE;

  return (
    <Box>
      <Typography variant="h5" component="h1" gutterBottom>
        {isActivation ? "Activacion de tarjeta" : "Cambio de clave"}
      </Typography>

      {isCardBlocked(session.cardStatusCode) ? (
        <BlockedCardAlert />
      ) : (
        <PasswordChangeForm cardNumberMasked={session.cardNumberMasked} />
      )}
    </Box>
  );
}
