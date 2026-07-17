import type { NextRequest } from "next/server";
import { validateOtp } from "@/services/otpService";
import { readCorrelationId, readJsonBody, readSessionCookieHeader, toNextResponse } from "@/lib/routeHandlerHelpers";
import type { ValidateOtpRequest } from "@/types/bff";

export async function POST(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  const parsed = await readJsonBody<ValidateOtpRequest>(request, correlationId);
  if ("errorResponse" in parsed) return parsed.errorResponse;

  const cookieHeader = readSessionCookieHeader(request);
  const result = await validateOtp(parsed.body, cookieHeader, correlationId);
  return toNextResponse(result, correlationId);
}
