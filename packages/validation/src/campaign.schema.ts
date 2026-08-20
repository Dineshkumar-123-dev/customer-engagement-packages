import { z } from 'zod';
import {
  campaignStatusSchema,
  channelSchema,
  objectIdSchema,
  paginationQueryObject,
  stripBlankFields,
} from './primitives.js';

/**
 * Both selection mechanisms combine rather than being mutually exclusive
 * (CD-8): the resolved set is the union of everyone carrying any of `tags` and
 * everyone named in `customerIds`, de-duplicated. Both default to empty, so a
 * caller may use either alone — an empty union is caught downstream by the
 * send path, which refuses to create a campaign with no sendable recipients.
 */
export const recipientSelectionSchema = z.object({
  tags: z.array(z.string().trim().min(1)).default([]),
  customerIds: z.array(objectIdSchema).default([]),
});

/** `POST /campaigns/preview` — resolves counts without queueing anything. */
export const previewRecipientsSchema = z.object({
  channel: channelSchema,
  recipients: recipientSelectionSchema,
});

const createCampaignObject = z.object({
  channel: channelSchema,
  subject: z.string().trim().min(1).max(200, 'Subject is too long.').optional(),
  body: z.string().trim().min(1, 'Body is required.').max(10_000, 'Body is too long.'),
  /**
   * Provenance only. Subject and body are snapshotted into the campaign at
   * send time (AD-11), so the campaign is unaffected if the template is later
   * edited or deleted.
   */
  templateId: objectIdSchema.optional(),
  recipients: recipientSelectionSchema,
});

export const createCampaignSchema = createCampaignObject.superRefine((value, ctx) => {
  if (value.channel === 'email' && !value.subject) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['subject'],
      message: 'An email campaign requires a subject.',
    });
  }
  if (value.channel === 'sms' && value.subject !== undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['subject'],
      message: 'An SMS campaign cannot have a subject.',
    });
  }
});

const campaignListQueryObject = paginationQueryObject.extend({
  channel: channelSchema.optional(),
  status: campaignStatusSchema.optional(),
  sentBy: objectIdSchema.optional(),
  /** Filters on the campaign's creation time; both bounds are inclusive. */
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export const campaignListQuerySchema = z.preprocess(stripBlankFields, campaignListQueryObject);

export type RecipientSelectionInput = z.infer<typeof recipientSelectionSchema>;
export type PreviewRecipientsInput = z.infer<typeof previewRecipientsSchema>;
export type CreateCampaignInput = z.infer<typeof createCampaignSchema>;
export type CampaignListQuery = z.infer<typeof campaignListQuerySchema>;
