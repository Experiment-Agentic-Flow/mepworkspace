import { FileCountResult, FileSearchMatch } from '@hcworkspace/shared/estimating/text-search/model';
import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const TextSearchActions = createActionGroup({
  source: 'textSearch',
  events: {
    /**
     * @param drawingId        Client-side drawing correlation key.
     * @param fileKey          Drawing.pngPath — used as the query key by the OCR search endpoint.
     * @param pdfPath          Drawing.pdfPath — forwarded for scanning when available.
     * @param query            Text to search for.
     * @param retryCount       Internal counter for TEXT_NOT_READY polling retries (omit on initial dispatch).
     * @param isPostScanning   Internal flag indicating this search is a retry after scanning trigger.
     */
    'Search Drawing': props<{
      drawingId: string;
      fileKey: string;
      pdfPath?: string | null;
      query: string;
      retryCount?: number;
      isPostScanning?: boolean;
    }>(),
    'Search Drawing Success': props<{ drawingId: string; matches: FileSearchMatch[] }>(),
    'Search Drawing Failure': props<{ error: unknown }>(),
    'Trigger Text Scanning': props<{ drawingId: string; fileKey: string; pdfPath?: string | null; query: string }>(),
    'Trigger Text Scanning Success': props<{
      drawingId: string;
      fileKey: string;
      pdfPath?: string | null;
      query: string;
    }>(),
    'Trigger Text Scanning Failure': props<{ error: unknown }>(),
    'Clear Text Search': emptyProps(),
  },
});

/**
 * Actions for OCR count search across all drawings in an estimate.
 *
 * Endpoint: GET /text-lines/count?estimateId=...&query=... → FileCountResult[]
 */
export const AllDrawingsTextSearchActions = createActionGroup({
  source: 'allDrawingsTextSearch',
  events: {
    'Count All Drawings': props<{ estimateId: string; query: string }>(),
    'Count All Drawings Success': props<{ counts: FileCountResult[] }>(),
    'Count All Drawings Failure': props<{ error: unknown }>(),
    'Clear All Drawings Text Search': emptyProps(),
  },
});
