import type { NextRequest } from "next/server";
import { generateOtp } from "@/services/otpService";
import { readCorrelationId, readSessionCookieHeader, toNextResponse } from "@/lib/routeHandlerHelpers";

export async function POST(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  const cookieHeader = readSessionCookieHeader(request);
  const result = await generateOtp(cookieHeader, correlationId);
  return toNextResponse(result, correlationId);
}
