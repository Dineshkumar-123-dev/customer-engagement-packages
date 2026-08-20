import { z } from 'zod';
import {
  csvToArray,
  customerStatusSchema,
  emailSchema,
  paginationQueryObject,
  stripBlankFields,
} from './primitives.js';

/**
 * Every optional field is `.optional()` and never `.nullable()`. That is load
 * bearing: the bulk importer feeds a parsed row straight into the duplicate
 * check, which takes `{ email?: string; contactNumber?: string }`. Admitting
 * `null` here would widen those fields and break that call at the type level.
 *
 * `name` is the only required field — matching the importer, which fails a
 * whole file for a missing `name` column but tolerates every other column
 * being absent.
 */
const customerObject = z.object({
  name: z.string().trim().min(1, 'Name is required.').max(200, 'Name is too long.'),
  contactNumber: z
    .string()
    .trim()
    .min(3, 'Contact number is too short.')
    .max(32, 'Contact number is too long.')
    .optional(),
  email: emailSchema.optional(),
  address: z.string().trim().max(500, 'Address is too long.').optional(),
  notes: z.string().trim().max(2000, 'Notes are too long.').optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  yearOfJoin: z.coerce
    .number()
    .int('Year of join must be a whole number.')
    .min(1900, 'Year of join looks out of range.')
    .max(2100, 'Year of join looks out of range.')
    .optional(),
  sourceOfEnquiry: z.string().trim().max(200, 'Source of enquiry is too long.').optional(),
});

/**
 * The contact number is *not* normalised to E.164 here. Normalisation depends
 * on `DEFAULT_COUNTRY_CODE`, which is backend configuration this package
 * deliberately knows nothing about — it happens at send time instead, where a
 * number that can't be normalised excludes that one recipient rather than
 * rejecting the record outright.
 */
export const customerInputSchema = z.preprocess(stripBlankFields, customerObject);

/**
 * A patch. Because blanks are stripped before parsing, sending `""` for a
 * field leaves it unchanged rather than clearing it — there is no
 * clear-this-field gesture in the API surface.
 */
export const updateCustomerSchema = z.preprocess(stripBlankFields, customerObject.partial());

const customerListQueryObject = paginationQueryObject.extend({
  /** Matched against name, email, and contact number. */
  search: z.string().trim().min(1).optional(),
  /** Archived customers are hidden unless asked for — the list is never "all". */
  status: customerStatusSchema.default('active'),
  /** `?tags=vip,gold` or a repeated parameter. All listed tags must match. */
  tags: z.preprocess(csvToArray, z.array(z.string().trim().min(1)).optional()),
  yearOfJoin: z.coerce.number().int().min(1900).max(2100).optional(),
  sourceOfEnquiry: z.string().trim().min(1).optional(),
  sortBy: z.enum(['name', 'createdAt']).default('createdAt'),
  sortDir: z.enum(['asc', 'desc']).default('desc'),
});

export const customerListQuerySchema = z.preprocess(stripBlankFields, customerListQueryObject);

export type CustomerInput = z.infer<typeof customerInputSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CustomerListQuery = z.infer<typeof customerListQuerySchema>;
