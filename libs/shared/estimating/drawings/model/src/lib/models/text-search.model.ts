/**
 * Response item from GET /text-lines/bounding-boxes.
 * Represents a single OCR text match bounding box returned by the search endpoint.
 *
 * @property fileKey       The file key used to query (corresponds to Drawing.pngPath).
 * @property boundingBox   [x1, y1, x2, y2, x3, y3, x4, y4] bounding box of the matched text in drawing coordinates.
 */
export interface FileTextSearchResult {
  fileKey: string;
  boundingBox: [number, number, number, number, number, number, number, number];
}

/**
 * Client-side OCR search match, enriched with the drawing id for state correlation.
 *
 * @property drawingId     The drawing the match belongs to (client-side correlation key).
 * @property fileKey       The file key (Drawing.pngPath) used to query the OCR service.
 * @property boundingBox   [x1, y1, x2, y2, x3, y3, x4, y4] bounding box of the matched text.
 */
export interface FileSearchMatch {
  drawingId: string;
  fileKey: string;
  boundingBox: [number, number, number, number, number, number, number, number];
}

/**
 * Response item from GET /text-lines/bboxes?estimateId=...&query=...
 * Represents a single OCR text match across all drawings in an estimate.
 *
 * @property drawingId     The drawing the bounding box belongs to.
 * @property boundingBox   [x1, y1, x2, y2, x3, y3, x4, y4] bounding box of the matched text in drawing coordinates.
 */
export interface FileBoundingBoxResult {
  drawingId: string;
  boundingBox: [number, number, number, number, number, number, number, number];
}

/**
 * Response item from GET /text-lines/count?estimateId=...&query=...
 * Represents the number of OCR text matches for a single drawing.
 *
 * @property drawingId  The drawing with matches.
 * @property count      Number of text matches found in that drawing.
 */
export interface FileCountResult {
  drawingId: string;
  count: number;
}
