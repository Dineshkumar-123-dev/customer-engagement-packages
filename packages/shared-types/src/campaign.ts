import type { Channel } from './common.js';

/**
 * `queued` -> `sending` -> `completed`. There is no `failed` campaign state:
 * a provider failure is per-recipient (see `MessageLogEntry`), and one
 * recipient failing never fails the campaign (E8-S3/E9-S3).
 */
export type CampaignStatus = 'queued' | 'sending' | 'completed';

/** One send, as recorded at dispatch time with its subject/body snapshot. */
export interface CampaignSummary {
  id: string;
  channel: Channel;
  subject: string | null;
  body: string;
  /** The template this was composed from, if any — kept for provenance only. */
  templateId: string | null;
  recipientCount: number;
  status: CampaignStatus;
  counts: {
    sent: number;
    failed: number;
  };
  sentBy: string | null;
  /** ISO-8601. */
  createdAt: string;
}

/**
 * A customer dropped from a selection, with the reason shown to the sender —
 * archived, no usable destination for the channel, or a duplicate destination
 * already covered by another customer in the same send.
 */
export interface ExcludedRecipient {
  customerId: string;
  name: string;
  reason: string;
}

/**
 * `POST /campaigns/preview`. The sender sees the resolved counts *before*
 * confirming (E8-S3/E9-S3) — nothing is queued by a preview.
 */
export interface RecipientPreview {
  recipientCount: number;
  excludedCount: number;
  excluded: ExcludedRecipient[];
}
