import type { NextRequest } from "next/server";
import { changePin } from "@/services/cardService";
import { readCorrelationId, readJsonBody, readSessionCookieHeader, toNextResponse } from "@/lib/routeHandlerHelpers";
import type { ChangePinRequest } from "@/types/bff";

export async function PUT(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  const parsed = await readJsonBody<ChangePinRequest>(request, correlationId);
  if ("errorResponse" in parsed) return parsed.errorResponse;

  const cookieHeader = readSessionCookieHeader(request);
  const result = await changePin(parsed.body, cookieHeader, correlationId);
  return toNextResponse(result, correlationId);
}
