import { redirect } from "next/navigation";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";
import { env } from "@/lib/env";
import { FeatureDisabledNotice } from "@/components/feedback/FeatureDisabledNotice";
import { DocumentFlowClient } from "@/components/documents/DocumentFlowClient";

export const metadata = { title: "Certificados — Portal Prepago" };

export default async function CertificatesPage() {
  const state = await requireSessionOrState();
  if (!state.authenticated) {
    redirect(ROUTES.login);
  }

  return (
    <Box>
      <Typography variant="h5" component="h1" gutterBottom>
        Certificados
      </Typography>
      {env.documentsEnabled ? (
        <DocumentFlowClient kind="CERTIFICATE" filePrefix="certificado" />
      ) : (
        <FeatureDisabledNotice featureName="certificados" />
      )}
    </Box>
  );
}
