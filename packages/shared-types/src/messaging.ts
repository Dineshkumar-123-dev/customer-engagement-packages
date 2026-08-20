import type { Channel } from './common.js';

/**
 * Per-recipient delivery state.
 *
 * Ranked, not free-form: `queued` < {`sent`, `unknown`} < {`delivered`,
 * `failed`}. The backend refuses transitions that would move backwards or
 * leave a terminal state, so a duplicate or late provider webhook is a no-op
 * (E9-S4). `unknown` exists so an unrecognised provider status string is
 * recorded and logged rather than silently dropped.
 */
export type MessageLogStatus = 'queued' | 'sent' | 'delivered' | 'failed' | 'unknown';

/** One row of the send log — one message to one customer. */
export interface MessageLogEntry {
  id: string;
  campaignId: string;
  customerId: string;
  channel: Channel;
  /** Email address or E.164 number, resolved and frozen at queue time. */
  destination: string;
  status: MessageLogStatus;
  failureReason: string | null;
  /** ISO-8601, or null while still queued. */
  sentAt: string | null;
  /** ISO-8601, or null until a provider delivery webhook confirms it. */
  deliveredAt: string | null;
}
