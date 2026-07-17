import { redirect } from "next/navigation";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";
import { env } from "@/lib/env";
import { FeatureDisabledNotice } from "@/components/feedback/FeatureDisabledNotice";
import { DocumentFlowClient } from "@/components/documents/DocumentFlowClient";

export const metadata = { title: "Extractos — Portal Prepago" };

export default async function DocumentsPage() {
  const state = await requireSessionOrState();
  if (!state.authenticated) {
    redirect(ROUTES.login);
  }

  return (
    <Box>
      <Typography variant="h5" component="h1" gutterBottom>
        Extractos
      </Typography>
      {env.documentsEnabled ? (
        <DocumentFlowClient kind="STATEMENT" filePrefix="extracto" />
      ) : (
        <FeatureDisabledNotice featureName="extractos" />
      )}
    </Box>
  );
}
