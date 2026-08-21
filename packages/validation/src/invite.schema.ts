import { z } from 'zod';
import { passwordSchema } from './primitives.js';

/**
 * `POST /invites/:token/accept` — the invited user choosing their own password.
 *
 * The token is a path parameter, not a body field, so it is deliberately
 * absent here: it is resolved and validated by `invite.service.ts`, which
 * compares its SHA-256 hash against the stored one. A schema check on the raw
 * token would prove nothing that the hash lookup doesn't already prove.
 *
 * Reuses `passwordSchema`, so an invited user meets exactly the same policy as
 * an admin reset or a self-service change — there is one password rule in this
 * system, not one per entry point.
 */
export const acceptInviteSchema = z.object({
  password: passwordSchema,
});

export type AcceptInviteInput = z.infer<typeof acceptInviteSchema>;
