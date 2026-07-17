import type { NextRequest } from "next/server";
import { logout } from "@/services/sessionService";
import { readCorrelationId, readSessionCookieHeader, toNextResponse } from "@/lib/routeHandlerHelpers";

export async function POST(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  const cookieHeader = readSessionCookieHeader(request);
  const result = await logout(cookieHeader, correlationId);
  return toNextResponse(result, correlationId);
}
