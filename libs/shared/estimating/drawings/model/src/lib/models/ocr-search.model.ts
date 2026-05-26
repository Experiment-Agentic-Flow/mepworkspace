/**
 * Response item from GET /text-lines/bboxes.
 * Represents a single OCR text match bounding box returned by the search endpoint.
 *
 * @property fileKey  The file key used to query (corresponds to Drawing.pngPath).
 * @property bbox     [x1, y1, x2, y2] bounding box of the matched text in drawing coordinates.
 */
export interface OcrTextSearchResult {
  fileKey: string;
  bbox: [number, number, number, number];
}

/**
 * Client-side OCR search match, enriched with the drawing id for state correlation.
 *
 * @property drawingId  The drawing the match belongs to (client-side correlation key).
 * @property fileKey    The file key (Drawing.pngPath) used to query the OCR service.
 * @property bbox       [x1, y1, x2, y2] bounding box of the matched text.
 */
export interface OcrSearchMatch {
  drawingId: string;
  fileKey: string;
  bbox: [number, number, number, number];
}

/**
 * Response item from GET /text-lines/bboxes?estimateId=...&query=...
 * Represents a single OCR text match across all drawings in an estimate.
 *
 * @property drawingId  The drawing the bounding box belongs to.
 * @property bbox       [x1, y1, x2, y2] bounding box of the matched text in drawing coordinates.
 */
export interface OcrDrawingBboxResult {
  drawingId: string;
  bbox: [number, number, number, number];
}

/**
 * Response item from GET /text-lines/count?estimateId=...&query=...
 * Represents the number of OCR text matches for a single drawing.
 *
 * @property drawingId  The drawing with matches.
 * @property count      Number of text matches found in that drawing.
 */
export interface OcrDrawingCountResult {
  drawingId: string;
  count: number;
}
