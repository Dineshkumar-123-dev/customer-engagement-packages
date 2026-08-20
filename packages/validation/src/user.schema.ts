import { z } from 'zod';
import {
  emailSchema,
  objectIdSchema,
  paginationQueryObject,
  passwordSchema,
  stripBlankFields,
  userStatusSchema,
} from './primitives.js';

/**
 * An admin sets the new account's first password directly — CD-6 removed email
 * invites, so there is no token-and-link flow. The account is created with
 * `mustChangePassword: true`, and the plaintext is echoed back exactly once so
 * the admin can pass it on.
 */
export const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120, 'Name is too long.'),
  email: emailSchema,
  roleId: objectIdSchema,
  initialPassword: passwordSchema,
});

/**
 * Only role and status are editable. Name is the user's own to change
 * (`PATCH /me`), email is the login identity and is not reassignable, and a
 * password is set through the reset endpoint so the invalidate-all-sessions
 * side effect can't be skipped.
 *
 * `roleId` is only checked for shape here — that it names an existing role,
 * and that the move doesn't strand the last holder of a critical permission,
 * is enforced in `user.service.ts` where the role documents are in hand.
 */
export const updateUserSchema = z.object({
  roleId: objectIdSchema.optional(),
  status: userStatusSchema.optional(),
});

export const resetPasswordSchema = z.object({
  newPassword: passwordSchema,
});

const userListQueryObject = paginationQueryObject.extend({
  /** Matched against name and email. */
  search: z.string().trim().min(1).optional(),
});

export const userListQuerySchema = z.preprocess(stripBlankFields, userListQueryObject);

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type UserListQuery = z.infer<typeof userListQuerySchema>;
