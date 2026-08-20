import { z } from 'zod';
import {
  messageLogStatusSchema,
  objectIdSchema,
  paginationQueryObject,
  stripBlankFields,
} from './primitives.js';

const messageLogListQueryObject = paginationQueryObject.extend({
  campaignId: objectIdSchema.optional(),
  status: messageLogStatusSchema.optional(),
});

export const messageLogListQuerySchema = z.preprocess(stripBlankFields, messageLogListQueryObject);

export type MessageLogListQuery = z.infer<typeof messageLogListQuerySchema>;
