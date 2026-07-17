import type { NextRequest } from "next/server";
import { getSession } from "@/services/sessionService";
import { readCorrelationId, readSessionCookieHeader, toNextResponse } from "@/lib/routeHandlerHelpers";

export async function GET(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  const cookieHeader = readSessionCookieHeader(request);
  const result = await getSession(cookieHeader, correlationId);
  return toNextResponse(result, correlationId);
}
