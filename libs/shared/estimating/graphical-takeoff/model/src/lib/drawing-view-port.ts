export interface DrawingViewport {
  drawingId: string;
  viewport: Viewport;
}

export interface Viewport {
  a: number;
  tx: number;
  ty: number;
}
