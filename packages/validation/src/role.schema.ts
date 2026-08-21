import { z } from 'zod';
import { stripBlankFields } from './primitives.js';

/**
 * Roles are data, not a fixed enum (see the backend's `role.model.ts`), so the
 * only closed set left is the permission vocabulary — and that is checked in
 * `role.service.ts` against `permissions/catalogue.ts`, not here. Restating the
 * twelve permission names in this package would give two lists to keep in sync,
 * which is exactly what the catalogue exists to prevent. An unknown permission
 * is therefore a 400 from the service, not a Zod issue.
 */
const roleObject = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120, 'Name is too long.'),
  description: z.string().trim().max(500, 'Description is too long.').optional(),
  /**
   * May be empty: a role with no permissions is a valid starting point in the
   * editor, and the "last holder" guards in `role.service.ts` — not this
   * schema — are what stop the last `manage_roles` holder from being stripped.
   */
  permissions: z.array(z.string()),
});

export const createRoleSchema = z.preprocess(stripBlankFields, roleObject);

/**
 * `stripBlankFields`, but `description` is left alone.
 *
 * On create, blank and absent mean the same thing. On update they do not: a
 * cleared description box is an instruction to remove the text, and stripping
 * it would silently discard that edit and leave the old value in place. Every
 * other field keeps the shared blank-is-absent behaviour.
 */
function stripBlanksKeepingDescription(value: unknown): unknown {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return value;
  }
  const input = value as Record<string, unknown>;
  // `undefined` is dropped by stripBlankFields, so this hides description from it.
  const out = stripBlankFields({ ...input, description: undefined }) as Record<string, unknown>;
  if ('description' in input) out.description = input.description;
  return out;
}

/**
 * Every field optional so the editor can PATCH a single change. `isSystem` and
 * `slug` are absent by design: the first is set at seed time and guards the
 * Super Admin role, the second is derived from the name at creation and stays
 * fixed so a rename can't break a lookup by slug.
 *
 * `description` additionally accepts `null` or `''` to clear it — the column is
 * nullable and `role.repository.ts` already writes `null`, so this is the only
 * piece that was missing.
 */
export const updateRoleSchema = z.preprocess(
  stripBlanksKeepingDescription,
  roleObject.partial().extend({
    description: z
      .string()
      .trim()
      .max(500, 'Description is too long.')
      .nullable()
      .optional()
      .transform((value) => (value === '' ? null : value)),
  }),
);

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
