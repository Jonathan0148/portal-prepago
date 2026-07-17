import { redirect } from "next/navigation";
import { requireSessionOrState } from "@/lib/session";
import { ROUTES } from "@/constants/routes";

export default async function RootPage() {
  const state = await requireSessionOrState();
  redirect(state.authenticated ? ROUTES.dashboard : ROUTES.login);
}
