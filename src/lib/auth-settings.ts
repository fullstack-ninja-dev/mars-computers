import "server-only";

// Enable only after schema/RLS verification and production Auth configuration.
export function dealerAuthEnabled() {
  return process.env.DEALER_AUTH_ENABLED === "true";
}