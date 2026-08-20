/** Customer records (E4/E5). Customers are archived, never hard-deleted. */

export type CustomerStatus = 'active' | 'archived';

/** The row shape used by list endpoints and every recipient picker. */
export interface CustomerSummary {
  id: string;
  name: string;
  contactNumber: string | null;
  email: string | null;
  tags: string[];
  yearOfJoin: number | null;
  sourceOfEnquiry: string | null;
  status: CustomerStatus;
  /** ISO-8601. */
  createdAt: string;
}

/** The single-customer shape: everything in the summary plus the long-form fields and audit trail. */
export interface CustomerDetail extends CustomerSummary {
  address: string | null;
  notes: string | null;
  /** User id, or null for records created before the field existed / by the importer with no uploader. */
  createdBy: string | null;
  updatedBy: string | null;
  /** ISO-8601. */
  updatedAt: string;
}
