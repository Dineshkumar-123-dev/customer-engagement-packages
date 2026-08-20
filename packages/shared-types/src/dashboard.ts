/** Overview dashboard (E12). Every figure is computed live, never cached. */

export interface DashboardSummary {
  customers: {
    active: number;
    archived: number;
  };
  messagesSent: {
    allTime: number;
    thisMonth: number;
    byChannel: {
      email: number;
      sms: number;
    };
  };
  unreadResponses: number;
}

export type ActivityType = 'customer_created' | 'campaign_sent' | 'response_received';

/** One line of the recent-activity feed, merged across three collections and sorted by time. */
export interface ActivityEntry {
  type: ActivityType;
  /** Id of the underlying customer / campaign / response. */
  refId: string;
  /** Pre-rendered, human-readable one-liner. */
  summary: string;
  /** User id of whoever caused it, where known. */
  actor: string | null;
  /** ISO-8601. */
  occurredAt: string;
}
