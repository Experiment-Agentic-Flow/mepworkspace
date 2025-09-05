/**
 * Interface representing a canvas link, as received from the backend.
 */
export interface CanvasLinkDto {
  passNumber: number;
  variableName: string;
  drawingId: string;
  variableId: string;
  annotationId: string;
}
