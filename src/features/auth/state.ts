/**
 * State for the auth forms.
 *
 * Lives outside `actions.ts` because a `"use server"` file can only export
 * async functions: any exported constant breaks the build.
 */

export type AuthState = {
  /** General error (credentials, network, rate limit). */
  error?: string;
  /** Success message that doesn't navigate away (e.g. "revisá tu casilla"). */
  notice?: string;
  /** Returned so what was typed isn't lost if validation fails. */
  email?: string;
};

export const initialAuthState: AuthState = {};
