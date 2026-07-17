import type { NextRequest } from "next/server";
import { changeEmail } from "@/services/accountService";
import { readCorrelationId, readJsonBody, readSessionCookieHeader, toNextResponse } from "@/lib/routeHandlerHelpers";
import type { ChangeEmailRequest } from "@/types/bff";

export async function PUT(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  const parsed = await readJsonBody<ChangeEmailRequest>(request, correlationId);
  if ("errorResponse" in parsed) return parsed.errorResponse;

  const cookieHeader = readSessionCookieHeader(request);
  const result = await changeEmail(parsed.body, cookieHeader, correlationId);
  return toNextResponse(result, correlationId);
}
