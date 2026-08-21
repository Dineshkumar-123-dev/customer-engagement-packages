/** Identity, roles, and the permission vocabulary (AD-8/E2). */

/**
 * The complete permission vocabulary — twelve values. The backend's
 * `src/permissions/catalogue.ts` is the source of truth for what each one
 * guards; this type is only the closed set of names, so that a typo in a
 * `protect(...)` call is a compile error rather than a silent 403.
 *
 * Which permissions a given role carries is no longer fixed — that moved into
 * the `roles` collection and is edited through `/api/v1/roles`. Only the names
 * are closed.
 */
export type Permission =
  | 'view_customers'
  | 'edit_customers'
  | 'archive_customers'
  | 'import_customers'
  | 'manage_templates'
  | 'send_communications'
  | 'view_send_log'
  | 'view_responses'
  | 'record_response'
  | 'view_dashboard'
  | 'manage_users'
  | 'manage_roles';

/** One permission as presented in the role editor — the name plus its display copy. */
export interface PermissionDescriptor {
  value: Permission;
  label: string;
  description: string;
}

/**
 * The permission catalogue grouped by feature area, as returned by
 * `GET /api/v1/roles/permissions-catalogue`. Drives the role editor's
 * one-row-per-module table, so the grouping is display order, not policy.
 */
export interface PermissionModule {
  key: string;
  label: string;
  permissions: PermissionDescriptor[];
}

/**
 * `invited` is the pre-activation state: the account exists and holds a role,
 * but its password is an inert random placeholder until the invite link is
 * accepted. `authService.login` rejects any non-`active` status, so an invited
 * account cannot be logged into (see `invite.service.ts`).
 */
export type UserStatus = 'active' | 'disabled' | 'invited';

/**
 * A role as referenced from a user record — enough to name and badge it,
 * without dragging its whole permission set into every user payload.
 */
export interface RoleSummary {
  id: string;
  name: string;
  /** Derived from the name at creation; stable identifier for the seeded roles. */
  slug: string;
  /** The seeded Super Admin role, which cannot be edited or deleted. */
  isSystem: boolean;
}

/** A role as returned by the role-management endpoints. */
export interface RoleDetail extends RoleSummary {
  description: string | null;
  permissions: Permission[];
  /** How many users currently hold this role — a role still in use cannot be deleted. */
  userCount: number;
  /** ISO-8601. */
  createdAt: string;
  /** ISO-8601. */
  updatedAt: string;
}

/**
 * `GET /invites/:token` — just enough to greet the visitor on the accept page.
 * Deliberately minimal: this endpoint is public, so it must not leak the role,
 * status, or anything else about the account behind an unaccepted token.
 */
export interface InviteDetail {
  name: string;
  email: string;
}

/**
 * The body of a successful login and of `GET /me` — the current identity plus
 * its *currently* derived permissions. Permissions are re-derived from the
 * user's role on every request (E2-S2), so a client may cache this only for
 * rendering, never as an authorization decision.
 */
export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: RoleSummary;
  mustChangePassword: boolean;
  permissions: Permission[];
}

/** A user as returned by the admin user-management endpoints. Never carries a password hash. */
export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: RoleSummary;
  status: UserStatus;
  mustChangePassword: boolean;
  /** ISO-8601, or null if the account has never logged in. */
  lastLoginAt: string | null;
  /** ISO-8601. */
  createdAt: string;
}

/**
 * The response to `POST /users` and `POST /users/:id/resend-invite`.
 *
 * No password is returned any more: the account is created `invited` with an
 * inert placeholder hash, and the user sets their own password through the
 * emailed invite link. `inviteEmailSent` reports whether that email actually
 * went out — a false here means the account exists but nobody has been told,
 * so the admin needs to resend rather than assume it worked.
 */
export interface CreatedUser extends UserSummary {
  inviteEmailSent: boolean;
}
