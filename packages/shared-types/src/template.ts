import type { Channel } from './common.js';

/**
 * A reusable message template (E7). Campaigns snapshot `subject`/`body` at
 * send time (AD-11), so editing or deleting a template never rewrites history.
 */
export interface TemplateSummary {
  id: string;
  name: string;
  channel: Channel;
  /** Always null for `sms` — an SMS template cannot carry a subject. */
  subject: string | null;
  body: string;
  createdBy: string | null;
  /** ISO-8601. */
  createdAt: string;
  /** ISO-8601. */
  updatedAt: string;
}
