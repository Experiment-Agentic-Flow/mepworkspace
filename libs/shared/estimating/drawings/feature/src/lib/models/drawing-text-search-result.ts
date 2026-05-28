export interface TextSearchElement {
  text: string;
  type: string;
  pageNumber: number;
  confidence: number;
  boundingBox: [number, number, number, number];
}

export interface DrawingTextSearchResult {
  drawingId: string;
  ocrFullText?: string;
  ocrElements?: TextSearchElement[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchResultMatch {
  drawingId: string;
  element: TextSearchElement;
}
