/**
 * `@customer-engagement/validation`
 *
 * One Zod schema per request shape, shared by the API and the web app. The
 * backend parses `req.body`/`req.query` with these (via its `validate`
 * middleware) and infers its controller/service input types from them, so a
 * schema change is a compile error at every call site rather than a runtime
 * surprise. The importer runs the same `customerInputSchema` per spreadsheet
 * row, which is what makes a manually created customer and an imported one
 * provably the same record.
 *
 * Depends on `zod` only — no backend imports, no environment access.
 */
export {
  objectIdSchema,
  emailSchema,
  channelSchema,
  userStatusSchema,
  customerStatusSchema,
  campaignStatusSchema,
  messageLogStatusSchema,
  responseMatchStatusSchema,
  responseChannelSchema,
  passwordSchema,
  PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  paginationQueryObject,
  paginationQuerySchema,
  stripBlankFields,
  csvToArray,
} from './primitives.js';
export type { PaginationQuery } from './primitives.js';

export { loginSchema, changePasswordSchema, updateProfileSchema } from './auth.schema.js';
export type { LoginInput, ChangePasswordInput, UpdateProfileInput } from './auth.schema.js';

export { acceptInviteSchema } from './invite.schema.js';
export type { AcceptInviteInput } from './invite.schema.js';

export { createRoleSchema, updateRoleSchema } from './role.schema.js';
export type { CreateRoleInput, UpdateRoleInput } from './role.schema.js';

export {
  createUserSchema,
  updateUserSchema,
  resetPasswordSchema,
  userListQuerySchema,
} from './user.schema.js';
export type {
  CreateUserInput,
  UpdateUserInput,
  ResetPasswordInput,
  UserListQuery,
} from './user.schema.js';

export {
  customerInputSchema,
  updateCustomerSchema,
  customerListQuerySchema,
} from './customer.schema.js';
export type {
  CustomerInput,
  UpdateCustomerInput,
  CustomerListQuery,
} from './customer.schema.js';

export {
  createTemplateSchema,
  updateTemplateSchema,
  templateListQuerySchema,
} from './template.schema.js';
export type {
  CreateTemplateInput,
  UpdateTemplateInput,
  TemplateListQuery,
} from './template.schema.js';

export {
  recipientSelectionSchema,
  previewRecipientsSchema,
  createCampaignSchema,
  campaignListQuerySchema,
} from './campaign.schema.js';
export type {
  RecipientSelectionInput,
  PreviewRecipientsInput,
  CreateCampaignInput,
  CampaignListQuery,
} from './campaign.schema.js';

export { messageLogListQuerySchema } from './messageLog.schema.js';
export type { MessageLogListQuery } from './messageLog.schema.js';

export {
  responseListQuerySchema,
  manualResponseSchema,
  assignResponseSchema,
} from './response.schema.js';
export type {
  ResponseListQuery,
  ManualResponseInput,
  AssignResponseInput,
} from './response.schema.js';
