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
 * Every field optional so the editor can PATCH a single change. `isSystem` and
 * `slug` are absent by design: the first is set at seed time and guards the
 * Super Admin role, the second is derived from the name at creation and stays
 * fixed so a rename can't break a lookup by slug.
 */
export const updateRoleSchema = z.preprocess(stripBlankFields, roleObject.partial());

export type CreateRoleInput = z.infer<typeof createRoleSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
