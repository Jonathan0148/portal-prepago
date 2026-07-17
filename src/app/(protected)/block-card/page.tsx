import { redirect } from "next/navigation";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";
import { isCardBlocked } from "@/constants/cardStatus";
import { BlockedCardAlert } from "@/components/dashboard/BlockedCardAlert";
import { BlockCardForm } from "@/app/(protected)/block-card/BlockCardForm";

export const metadata = { title: "Bloqueo de tarjeta — Portal Prepago" };

export default async function BlockCardPage() {
  const state = await requireSessionOrState();
  if (!state.authenticated) {
    redirect(ROUTES.login);
  }
  const { session } = state;

  return (
    <Box>
      <Typography variant="h5" component="h1" gutterBottom>
        Bloqueo de tarjeta
      </Typography>

      {isCardBlocked(session.cardStatusCode) ? (
        <BlockedCardAlert />
      ) : (
        <BlockCardForm cardNumberMasked={session.cardNumberMasked} />
      )}
    </Box>
  );
}
