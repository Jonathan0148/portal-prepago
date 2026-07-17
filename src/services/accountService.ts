import "server-only";
import { callBff } from "@/lib/bffClient";
import { BFF_PATHS } from "@/constants/api";
import type { ChangeEmailRequest, OperationResponse } from "@/types/bff";

export function changeEmail(
  body: ChangeEmailRequest,
  cookieHeader: string | null,
  correlationId: string,
) {
  return callBff<OperationResponse>({
    method: "PUT",
    path: BFF_PATHS.accountsEmail,
    correlationId,
    cookieHeader,
    body,
  });
}
