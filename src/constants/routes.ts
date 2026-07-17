export const ROUTES = {
  login: "/login",
  dashboard: "/dashboard",
  blockCard: "/block-card",
  passwordChange: "/password-change",
  emailChange: "/email-change",
  documents: "/documents",
  certificates: "/certificates",
} as const;

export const PUBLIC_ROUTES: readonly string[] = [ROUTES.login];
