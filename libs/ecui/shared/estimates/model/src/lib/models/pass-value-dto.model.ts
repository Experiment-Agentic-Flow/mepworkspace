/**
 * Interface representing a pass value, as received from the backend.
 */
export interface PassValueDto {
  name: string;
  unit: string;
  value: number;
  valueName: string; // this is a place to store a Choice Name from a Variable-with-Choices
  drawingId: string;
  annotationId: string;
}
