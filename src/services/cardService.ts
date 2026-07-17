import "server-only";
import { callBff } from "@/lib/bffClient";
import { BFF_PATHS } from "@/constants/api";
import type { ChangeCardStatusRequest, ChangePinRequest, OperationResponse } from "@/types/bff";

export function changeCardStatus(
  body: ChangeCardStatusRequest,
  cookieHeader: string | null,
  correlationId: string,
) {
  return callBff<OperationResponse>({
    method: "PUT",
    path: BFF_PATHS.cardsStatus,
    correlationId,
    cookieHeader,
    body,
  });
}

export function changePin(
  body: ChangePinRequest,
  cookieHeader: string | null,
  correlationId: string,
) {
  return callBff<OperationResponse>({
    method: "PUT",
    path: BFF_PATHS.cardsPin,
    correlationId,
    cookieHeader,
    body,
  });
}
