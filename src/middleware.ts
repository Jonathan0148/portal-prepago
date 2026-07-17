import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME } from "@/constants/api";
import { ROUTES } from "@/constants/routes";

/**
 * Middleware de navegacion (seccion 16 del prompt de Fase 3.2): es solo una optimizacion de
 * redireccion rapida cuando NO existe ninguna cookie de sesion. NO es la fuente de verdad de
 * autenticacion: eso lo decide siempre el layout del grupo protegido, que consulta
 * GET /api/v1/session contra el BFF (ver src/lib/session.ts, requireSessionOrState). Una cookie
 * presente pero invalida/expirada pasa el middleware y es rechazada por ese chequeo autoritativo.
 */
export function middleware(request: NextRequest) {
  const hasSessionCookie = request.cookies.has(SESSION_COOKIE_NAME);

  if (!hasSessionCookie) {
    const loginUrl = new URL(ROUTES.login, request.url);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/block-card/:path*",
    "/password-change/:path*",
    "/email-change/:path*",
    "/documents/:path*",
    "/certificates/:path*",
  ],
};
