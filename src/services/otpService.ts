import "server-only";
import { callBff } from "@/lib/bffClient";
import { BFF_PATHS } from "@/constants/api";
import type { GenerateOtpResponse, ValidateOtpRequest, ValidateOtpResponse } from "@/types/bff";

export function generateOtp(cookieHeader: string | null, correlationId: string) {
  return callBff<GenerateOtpResponse>({
    method: "POST",
    path: BFF_PATHS.otpGenerate,
    correlationId,
    cookieHeader,
  });
}

export function validateOtp(
  body: ValidateOtpRequest,
  cookieHeader: string | null,
  correlationId: string,
) {
  return callBff<ValidateOtpResponse>({
    method: "POST",
    path: BFF_PATHS.otpValidate,
    correlationId,
    cookieHeader,
    body,
  });
}
