import type { NextRequest } from "next/server";
import { changeCardStatus } from "@/services/cardService";
import { readCorrelationId, readJsonBody, readSessionCookieHeader, toNextResponse } from "@/lib/routeHandlerHelpers";
import type { ChangeCardStatusRequest } from "@/types/bff";

export async function PUT(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  const parsed = await readJsonBody<ChangeCardStatusRequest>(request, correlationId);
  if ("errorResponse" in parsed) return parsed.errorResponse;

  const cookieHeader = readSessionCookieHeader(request);
  const result = await changeCardStatus(parsed.body, cookieHeader, correlationId);
  return toNextResponse(result, correlationId);
}
