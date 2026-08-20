/** Bulk customer import from CSV/Excel (E6). Parsing happens in a background job, never in the request. */

export type ImportJobStatus = 'pending' | 'processing' | 'completed' | 'failed';

/** One rejected row, reported back with the file's own 1-based data-row number. */
export interface ImportErrorRow {
  row: number;
  reason: string;
}

export interface ImportJobSummary {
  id: string;
  fileName: string;
  status: ImportJobStatus;
  /** `total` is rows read; the other three partition it. */
  counts: {
    total: number;
    imported: number;
    duplicates: number;
    errors: number;
  };
  /** Set only when `status` is `failed` — a whole-file failure (unreadable, no rows, bad columns). */
  failureReason: string | null;
  uploadedBy: string | null;
  /** ISO-8601. */
  createdAt: string;
}
