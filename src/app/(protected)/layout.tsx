import { redirect } from "next/navigation";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";
import { AppShell } from "@/components/layout/AppShell";
import { env } from "@/lib/env";

/**
 * Chequeo autoritativo de sesion (seccion 16 del prompt de Fase 3.2): consulta el BFF real via
 * requireSessionOrState(); el middleware solo filtra por ausencia total de cookie, esta capa
 * decide si la sesion es realmente valida.
 */
export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const state = await requireSessionOrState();
  if (!state.authenticated) {
    redirect(ROUTES.login);
  }

  return (
    <AppShell appName={env.appName} documentsEnabled={env.documentsEnabled}>
      {children}
    </AppShell>
  );
}
