import type { NextRequest } from "next/server";
import { login } from "@/services/sessionService";
import { readCorrelationId, readJsonBody, toNextResponse } from "@/lib/routeHandlerHelpers";
import type { LoginRequest } from "@/types/bff";

export async function POST(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  const parsed = await readJsonBody<LoginRequest>(request, correlationId);
  if ("errorResponse" in parsed) return parsed.errorResponse;

  const result = await login(parsed.body, correlationId);
  return toNextResponse(result, correlationId);
}
