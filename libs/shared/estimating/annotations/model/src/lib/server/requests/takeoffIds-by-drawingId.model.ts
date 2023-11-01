export interface TakeOffIdsByDrawingId {
  drawingId: string;
  takeoffIds: string[];
}

export interface TakeOffIdsByDrawingIdAndMultiPageId extends TakeOffIdsByDrawingId {
  multiPageId?: string;
}
