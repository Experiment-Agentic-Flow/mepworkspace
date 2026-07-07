/**
 * Represents the screen coordinates of a single OCR text match to be highlighted on the canvas.
 */
export interface TextSearchHighlight {
  /** [x1, y1, x2, y2, x3, y3, x4, y4] bounding box of the matched OCR element. */
  boundingBox: [number, number, number, number, number, number, number, number];
  /** Page number within the drawing on which the element appears. */
  pageNumber: number;
}
