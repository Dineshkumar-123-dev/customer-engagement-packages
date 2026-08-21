/**
 * `@customer-engagement/shared-types`
 *
 * The API's wire contract, shared verbatim by the Express backend and the
 * Next.js frontend so the two can never drift. Types only — no runtime code,
 * no dependencies. Anything needing a runtime check belongs in
 * `@customer-engagement/validation` instead.
 */
export type { Channel, PageInfo, Paginated, ApiErrorBody, ProviderModes, HealthStatus, JobStatus } from './common.js';
export type {
  Permission,
  PermissionDescriptor,
  PermissionModule,
  UserStatus,
  InviteDetail,
  RoleSummary,
  RoleDetail,
  AuthUser,
  UserSummary,
  CreatedUser,
} from './auth.js';
export type { CustomerStatus, CustomerSummary, CustomerDetail } from './customer.js';
export type { TemplateSummary } from './template.js';
export type { CampaignStatus, CampaignSummary, ExcludedRecipient, RecipientPreview } from './campaign.js';
export type { MessageLogStatus, MessageLogEntry } from './messaging.js';
export type { ResponseChannel, ResponseMatchStatus, CustomerResponseEntry } from './response.js';
export type { ImportJobStatus, ImportErrorRow, ImportJobSummary } from './import.js';
export type { DashboardSummary, ActivityType, ActivityEntry } from './dashboard.js';
