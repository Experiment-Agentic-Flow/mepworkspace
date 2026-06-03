import { FileBoundingBoxResult, FileCountResult, FileSearchMatch } from '@hcworkspace/shared/estimating/drawings/model';
import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const TextSearchActions = createActionGroup({
  source: 'textSearch',
  events: {
    /**
     * @param drawingId  Client-side drawing correlation key.
     * @param fileKey    Drawing.pngPath — used as the query key by the OCR search endpoint.
     * @param query      Text to search for.
     */
    'Search Drawing': props<{ drawingId: string; fileKey: string; query: string }>(),
    'Search Drawing Success': props<{ drawingId: string; matches: FileSearchMatch[] }>(),
    'Search Drawing Failure': props<{ error: unknown }>(),
    'Clear Text Search': emptyProps(),
  },
});

/**
 * Actions for OCR search across all drawings in an estimate.
 *
 * Endpoints:
 *  - Count:  GET /text-lines/count?estimateId=...&query=...  → FileCountResult[]
 *  - Search: GET /text-lines/bboxes?estimateId=...&query=... → FileBoundingBoxResult[]
 */
export const AllDrawingsTextSearchActions = createActionGroup({
  source: 'allDrawingsTextSearch',
  events: {
    'Count All Drawings': props<{ estimateId: string; query: string }>(),
    'Count All Drawings Success': props<{ counts: FileCountResult[] }>(),
    'Count All Drawings Failure': props<{ error: unknown }>(),
    'Search All Drawings': props<{ estimateId: string; query: string }>(),
    'Search All Drawings Success': props<{ results: FileBoundingBoxResult[] }>(),
    'Search All Drawings Failure': props<{ error: unknown }>(),
    'Clear All Drawings Text Search': emptyProps(),
  },
});
