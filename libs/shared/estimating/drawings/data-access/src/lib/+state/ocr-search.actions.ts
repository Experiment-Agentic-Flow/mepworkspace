import { FileBoundingBoxResult, FileCountResult, FileSearchMatch } from '@hcworkspace/shared/estimating/drawings/model';
import { createActionGroup, emptyProps, props } from '@ngrx/store';

export const OcrSearchActions = createActionGroup({
  source: 'OcrSearch',
  events: {
    /**
     * @param drawingId  Client-side drawing correlation key.
     * @param fileKey    Drawing.pngPath — used as the query key by the OCR search endpoint.
     * @param query      Text to search for.
     */
    'Search Drawing Ocr': props<{ drawingId: string; fileKey: string; query: string }>(),
    'Search Drawing Ocr Success': props<{ drawingId: string; matches: FileSearchMatch[] }>(),
    'Search Drawing Ocr Failure': props<{ error: unknown }>(),
    'Clear Ocr Search': emptyProps(),
  },
});

/**
 * Actions for OCR search across all drawings in an estimate.
 *
 * Endpoints:
 *  - Count:  GET /text-lines/count?estimateId=...&query=...  → FileCountResult[]
 *  - Search: GET /text-lines/bboxes?estimateId=...&query=... → FileBoundingBoxResult[]
 */
export const OcrAllDrawingsSearchActions = createActionGroup({
  source: 'OcrAllDrawingsSearch',
  events: {
    'Count All Drawings Ocr': props<{ estimateId: string; query: string }>(),
    'Count All Drawings Ocr Success': props<{ counts: FileCountResult[] }>(),
    'Count All Drawings Ocr Failure': props<{ error: unknown }>(),
    'Search All Drawings Ocr': props<{ estimateId: string; query: string }>(),
    'Search All Drawings Ocr Success': props<{ results: FileBoundingBoxResult[] }>(),
    'Search All Drawings Ocr Failure': props<{ error: unknown }>(),
    'Clear All Drawings Ocr Search': emptyProps(),
  },
});
