export interface OcrTextElement {
  text: string;
  type: string;
  pageNumber: number;
  confidence: number;
  boundingBox: [number, number, number, number];
}

export interface DrawingOcrResult {
  drawingId: string;
  ocrFullText?: string;
  ocrElements?: OcrTextElement[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchResultMatch {
  drawingId: string;
  element: OcrTextElement;
}
