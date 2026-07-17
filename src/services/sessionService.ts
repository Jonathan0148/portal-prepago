import "server-only";
import { callBff } from "@/lib/bffClient";
import { BFF_PATHS } from "@/constants/api";
import type { LoginRequest, SessionResponse } from "@/types/bff";

export function login(body: LoginRequest, correlationId: string) {
  return callBff<SessionResponse>({
    method: "POST",
    path: BFF_PATHS.sessionLogin,
    correlationId,
    body,
  });
}

export function logout(cookieHeader: string | null, correlationId: string) {
  return callBff<Record<string, never>>({
    method: "POST",
    path: BFF_PATHS.sessionLogout,
    correlationId,
    cookieHeader,
  });
}

export function getSession(cookieHeader: string | null, correlationId: string) {
  return callBff<SessionResponse>({
    method: "GET",
    path: BFF_PATHS.session,
    correlationId,
    cookieHeader,
  });
}
