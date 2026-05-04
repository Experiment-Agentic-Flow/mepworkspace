export interface RestoreDrawingVersionRequest {
  correlationId: string;
  currentDrawingId : string;
  drawingToRestoreId : string;   
  estimateId: string;
}