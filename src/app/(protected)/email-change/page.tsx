import { redirect } from "next/navigation";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";
import { isCardBlocked } from "@/constants/cardStatus";
import { BlockedCardAlert } from "@/components/dashboard/BlockedCardAlert";
import { EmailChangeForm } from "@/app/(protected)/email-change/EmailChangeForm";

export const metadata = { title: "Cambio de correo — Portal Prepago" };

export default async function EmailChangePage() {
  const state = await requireSessionOrState();
  if (!state.authenticated) {
    redirect(ROUTES.login);
  }
  const { session } = state;

  return (
    <Box>
      <Typography variant="h5" component="h1" gutterBottom>
        Cambio de correo
      </Typography>

      {isCardBlocked(session.cardStatusCode) ? (
        <BlockedCardAlert />
      ) : (
        <EmailChangeForm currentEmail={session.email} />
      )}
    </Box>
  );
}
