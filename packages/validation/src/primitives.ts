import { z } from 'zod';

/**
 * Building blocks shared by the resource schemas. Everything here is
 * environment-agnostic: these schemas run unchanged in the API (validating
 * `req.body`/`req.query`), in the import worker (validating a spreadsheet
 * row), and in the browser bundle (validating a form before submit).
 */

/** A Mongo ObjectId as it appears on the wire. */
export const objectIdSchema = z
  .string()
  .regex(/^[a-f\d]{24}$/i, 'Must be a valid 24-character id.');

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, 'Email address is too long.')
  .email('Must be a valid email address.');

export const channelSchema = z.enum(['email', 'sms']);

export const userStatusSchema = z.enum(['active', 'disabled']);

export const customerStatusSchema = z.enum(['active', 'archived']);

export const campaignStatusSchema = z.enum(['queued', 'sending', 'completed']);

export const messageLogStatusSchema = z.enum(['queued', 'sent', 'delivered', 'failed', 'unknown']);

export const responseMatchStatusSchema = z.enum(['matched', 'unmatched']);

/** Wider than `channelSchema`: a reply can also be one a team member typed in. */
export const responseChannelSchema = z.enum(['sms', 'email', 'manual']);

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

/**
 * The one password policy in the system — applied to the bootstrap admin seed,
 * to admin-created accounts, to admin resets, and to a user's own change. It
 * lives here rather than in the backend so a frontend form can enforce exactly
 * the same rule without restating it and drifting.
 *
 * Deliberately length-and-composition based, with no maximum-age or reuse
 * history: those need state the MVP data model doesn't carry.
 */
export const passwordSchema = z
  .string()
  .min(PASSWORD_MIN_LENGTH, `Password must be at least ${PASSWORD_MIN_LENGTH} characters.`)
  .max(PASSWORD_MAX_LENGTH, `Password must be at most ${PASSWORD_MAX_LENGTH} characters.`)
  .regex(/[a-z]/, 'Password must contain a lowercase letter.')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter.')
  .regex(/\d/, 'Password must contain a number.');

/**
 * Drops keys whose value is `null`, `undefined`, or a whitespace-only string,
 * so "absent" and "present but empty" mean the same thing.
 *
 * This is not cosmetic. Two real callers depend on it: a query string built by
 * a client that always appends every filter (`?status=&tags=`), and the bulk
 * importer, which reads empty spreadsheet cells as `''` — without this, an
 * optional email column would fail `.email()` on every blank cell and reject
 * otherwise-valid rows.
 */
export function stripBlankFields(value: unknown): unknown {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return value;
  }
  const out: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (entry === null || entry === undefined) continue;
    if (typeof entry === 'string' && entry.trim() === '') continue;
    out[key] = entry;
  }
  return out;
}

/** Accepts `?tags=a,b,c` as well as a repeated/array parameter. */
export function csvToArray(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/** The two parameters every list endpoint accepts. Extend this, don't restate it. */
export const paginationQueryObject = z.object({
  page: z.coerce.number().int().min(1, 'Page must be 1 or greater.').default(1),
  pageSize: z.coerce
    .number()
    .int()
    .min(1, 'Page size must be 1 or greater.')
    .max(100, 'Page size may not exceed 100.')
    .default(20),
});

export const paginationQuerySchema = z.preprocess(stripBlankFields, paginationQueryObject);

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
