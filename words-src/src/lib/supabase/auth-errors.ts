import type { MessageKey } from "@/messages";

type AuthFailure = {
  code?: string;
  message?: string;
};

export function authFailureMessageKey(error: AuthFailure): MessageKey {
  const value = `${error.code ?? ""} ${error.message ?? ""}`.toLowerCase();
  if (value.includes("rate") && value.includes("limit")) return "authRateLimit";
  if (value.includes("otp") || value.includes("token") || value.includes("expired")) return "authInvalidCode";
  return "authError";
}
