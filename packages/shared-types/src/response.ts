/** Inbound customer replies (E11) — matched to a customer, or queued for manual assignment. */

/**
 * `sms` arrives via the Twilio webhook, `email` via the inbound-mail poller
 * (`src/providers/inboundEmail`), and `manual` is typed in by a team member
 * (E11-S3) for a reply that came in out of band.
 */
export type ResponseChannel = 'sms' | 'email' | 'manual';

/**
 * `unmatched` covers both "no customer has this number" and "more than one
 * does" — the MVP data model has no separate `ambiguous` state, so an
 * ambiguous sender is routed to the same manual-assignment queue.
 */
export type ResponseMatchStatus = 'matched' | 'unmatched';

export interface CustomerResponseEntry {
  id: string;
  /** Null while unmatched, until a team member assigns it. */
  customerId: string | null;
  channel: ResponseChannel;
  content: string;
  /** The raw sender address/number as the provider reported it. */
  fromAddress: string | null;
  matchStatus: ResponseMatchStatus;
  /** Best-effort: the most recent campaign sent to this customer on this channel, where derivable. */
  inReplyToCampaignId: string | null;
  /** ISO-8601. */
  receivedAt: string;
  /** Set only for manually recorded responses. */
  recordedBy: string | null;
  /** ISO-8601, or null while unread. Set the first time the response is opened. */
  readAt: string | null;
}
