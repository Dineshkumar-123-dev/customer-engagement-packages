import { z } from 'zod';
import { emailSchema, passwordSchema } from './primitives.js';

/**
 * Login deliberately validates the *current* password with `min(1)` and not
 * `passwordSchema`: the policy may have tightened since the account was
 * created, and an existing user must still be able to sign in and change it.
 * Only passwords being *set* are held to the policy.
 */
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Password is required.'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: passwordSchema,
});

/** `PATCH /me` — a user may change their own display name and nothing else. */
export const updateProfileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120, 'Name is too long.'),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
