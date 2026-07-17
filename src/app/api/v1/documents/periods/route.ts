import type { NextRequest } from "next/server";
import { getAvailablePeriods } from "@/services/documentService";
import {
  featureDisabledResponse,
  readCorrelationId,
  readJsonBody,
  readSessionCookieHeader,
  toNextResponse,
} from "@/lib/routeHandlerHelpers";
import { env } from "@/lib/env";
import type { DocumentKindRequest } from "@/types/bff";

export async function POST(request: NextRequest) {
  const correlationId = readCorrelationId(request);
  if (!env.documentsEnabled) return featureDisabledResponse(correlationId);

  const parsed = await readJsonBody<DocumentKindRequest>(request, correlationId);
  if ("errorResponse" in parsed) return parsed.errorResponse;

  const cookieHeader = readSessionCookieHeader(request);
  const result = await getAvailablePeriods(parsed.body, cookieHeader, correlationId);
  return toNextResponse(result, correlationId);
}
