// Auth email redirects use the live origin (local development stays local).
export function authRedirect(origin, mode) {
  const base = new URL(origin);
  return new URL("/?auth=" + mode, base.origin).href;
}
export function readAuthCallback(href) {
  if (!href) return null;
  const u = new URL(href);
  const hash = new URLSearchParams(u.hash.slice(1));
  const type = hash.get("type") || u.searchParams.get("type");
  const error =
    hash.get("error_code") ||
    u.searchParams.get("error_code") ||
    hash.get("error") ||
    u.searchParams.get("error");
  const mode =
    u.searchParams.get("auth") ||
    (type === "recovery"
      ? "reset"
      : type === "signup" || type === "email"
        ? "confirm"
        : error
          ? "confirm"
          : null);
  return ["reset", "account", "confirm"].includes(mode)
    ? { mode, error }
    : null;
}
export function callbackScreen(callback, session) {
  const { mode, error } = callback;
  if (mode === "reset") {
    return !error && session
      ? { page: "Reset password", notice: "" }
      : {
          page: "Forgot password",
          notice:
            "This password reset link is invalid or has expired. Request a new link below.",
        };
  }
  if (mode === "confirm") {
    return !error && session?.user?.email_confirmed_at
      ? {
          page: "Email confirmed",
          notice:
            "Your email address is verified. Your DETARA account is ready.",
        }
      : {
          page: "Verify email",
          notice:
            "This confirmation link is invalid or has expired. Request a new verification email below.",
        };
  }
  return !error && session
    ? { page: "Account", notice: "" }
    : {
        page: "Login",
        notice: "Sign-in could not be completed. Please try again.",
      };
}
