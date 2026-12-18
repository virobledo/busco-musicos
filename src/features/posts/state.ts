import type { PostFormValues } from "./schemas";

/**
 * State for post forms and actions.
 *
 * Lives outside `actions.ts` because a `"use server"` file can only export
 * async functions: any exported constant breaks the build.
 */

export type PostFormState = {
  /** General error (permissions, network, database). */
  error?: string;
  /** Per-field errors, rendered next to each input. */
  errors?: Record<string, string>;
  /** What the person had typed, so it isn't lost. */
  values?: PostFormValues;
};

export const initialPostFormState: PostFormState = {};

/** Result of non-form actions (pause, close, delete). */
export type SimpleActionState = {
  error?: string;
  ok?: boolean;
};

export type RevealEmailState = { email: string } | { error: string };
