/**
 * Cross-cutting shapes shared by every resource.
 *
 * Every date crossing the API boundary is an ISO-8601 **string**, never a
 * `Date` — these types are consumed by the browser bundle as well as the API,
 * and `JSON.parse` never revives a `Date`. The backend's `toSummary`/`toEntry`
 * mappers are the single place `.toISOString()` is applied.
 */

/** The two delivery channels in MVP scope. WhatsApp/inbound email are out (CD-x, see backend README). */
export type Channel = 'email' | 'sms';

/** Pagination envelope returned alongside every list endpoint's `items`. */
export interface PageInfo {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

/** Standard list-endpoint response body. */
export interface Paginated<TItem> {
  items: TItem[];
  page: PageInfo;
}

/**
 * The one error contract every failing response uses — produced centrally by
 * the backend's `errorHandler` from a thrown `HttpError`, and unwrapped
 * centrally by the frontend's `apiFetch` into an `ApiClientError`.
 */
export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

/**
 * Which adapter is wired up behind each channel.
 *
 * `test` records sends in memory and never reaches the network, so a campaign
 * reports every recipient as `sent` while nothing is delivered — the send log
 * cannot distinguish that from a real send, which is exactly why the mode is
 * reported here.
 */
export interface ProviderModes {
  email: 'sendgrid' | 'smtp' | 'test';
  sms: 'twilio' | 'test';
}

/** `GET /api/v1/health`. A degraded dependency is a reportable state, not a 500. */
export interface HealthStatus {
  status: 'ok' | 'degraded';
  db: 'connected' | 'connecting' | 'disconnected';
  uptimeSeconds: number;
  providers: ProviderModes;
}

/** Lifecycle of a row in the MongoDB-backed job queue. */
export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';
