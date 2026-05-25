import { OcrSearchMatch } from '@hcworkspace/shared/estimating/drawings/model';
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
    'Search Drawing Ocr Success': props<{ drawingId: string; matches: OcrSearchMatch[] }>(),
    'Search Drawing Ocr Failure': props<{ error: unknown }>(),
    'Clear Ocr Search': emptyProps(),
  },
});
