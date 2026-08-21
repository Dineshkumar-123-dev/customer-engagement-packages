import { z } from 'zod';
import {
  objectIdSchema,
  paginationQueryObject,
  responseChannelSchema,
  responseMatchStatusSchema,
  stripBlankFields,
} from './primitives.js';

const responseListQueryObject = paginationQueryObject.extend({
  /** `unmatched` is the manual-assignment queue. */
  matchStatus: responseMatchStatusSchema.optional(),
  /** Narrows the inbox to one reply channel. */
  channel: responseChannelSchema.optional(),
  /** Filters on when the reply was received; both bounds are inclusive. */
  dateFrom: z.coerce.date().optional(),
  dateTo: z.coerce.date().optional(),
});

export const responseListQuerySchema = z.preprocess(stripBlankFields, responseListQueryObject);

/**
 * A reply that arrived out of band — by phone, in person, or on a channel the
 * MVP doesn't integrate (E11-S3). `receivedAt` defaults to now but is settable,
 * because the point of recording one is usually that it happened earlier.
 */
export const manualResponseSchema = z.object({
  content: z.string().trim().min(1, 'Response content is required.').max(5000, 'Response is too long.'),
  receivedAt: z.coerce.date().default(() => new Date()),
});

/** Attaches an unmatched inbound reply to a customer. */
export const assignResponseSchema = z.object({
  customerId: objectIdSchema,
});

export type ResponseListQuery = z.infer<typeof responseListQuerySchema>;
export type ManualResponseInput = z.infer<typeof manualResponseSchema>;
export type AssignResponseInput = z.infer<typeof assignResponseSchema>;
