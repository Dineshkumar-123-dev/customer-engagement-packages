import { z } from 'zod';
import { channelSchema, stripBlankFields } from './primitives.js';

const templateObject = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(120, 'Name is too long.'),
  channel: channelSchema,
  subject: z.string().trim().min(1).max(200, 'Subject is too long.').optional(),
  body: z.string().trim().min(1, 'Body is required.').max(10_000, 'Body is too long.'),
});

/**
 * Subject is required for `email` and forbidden for `sms`. The same rule is
 * enforced again in the update path by the template service — asserting it
 * here as well means a bad create is a 400 with a field-level message rather
 * than a template that only fails later, at send time.
 */
function checkSubjectMatchesChannel(
  value: { channel?: 'email' | 'sms'; subject?: string },
  ctx: z.RefinementCtx,
): void {
  if (value.channel === 'email' && !value.subject) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['subject'],
      message: 'An email template requires a subject.',
    });
  }
  if (value.channel === 'sms' && value.subject !== undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['subject'],
      message: 'An SMS template cannot have a subject.',
    });
  }
}

export const createTemplateSchema = z
  .preprocess(stripBlankFields, templateObject)
  .superRefine(checkSubjectMatchesChannel);

/**
 * `channel` is intentionally absent: it is fixed at creation. Switching an
 * existing template's channel would either strand a subject on an SMS
 * template or leave an email template without one, and the uniqueness index
 * is `(name, channel)`, so a switch could also collide silently.
 */
export const updateTemplateSchema = z.preprocess(
  stripBlankFields,
  templateObject.omit({ channel: true }).partial(),
);

const templateListQueryObject = z.object({
  channel: channelSchema.optional(),
});

export const templateListQuerySchema = z.preprocess(stripBlankFields, templateListQueryObject);

export type CreateTemplateInput = z.infer<typeof createTemplateSchema>;
export type UpdateTemplateInput = z.infer<typeof updateTemplateSchema>;
export type TemplateListQuery = z.infer<typeof templateListQuerySchema>;
