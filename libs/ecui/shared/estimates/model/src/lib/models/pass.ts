// this is a minimal Pass model with no dependencies to business logic classes
// It should be used for inter library communication

export interface PassModel {
  passNumber: number;
  type: string;
  remark: string;
  values: PassValueModel[];
  result: PassValueModel;
}
export interface PassValueModel {
  valueName?: string;
  drawingId?: string;
  annotationId?: string;
}
