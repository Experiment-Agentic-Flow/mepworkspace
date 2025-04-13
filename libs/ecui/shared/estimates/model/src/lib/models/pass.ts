// this is a minimal Pass model with no dependencies to business logic classes
// It should be used for inter library communication

export interface Pass {
  passNumber: number;
  type: string;
  remark: string;
  values: PassValue[];
  result: PassValue;
}
export interface PassValue {
  valueName?: string;
  drawingId?: string;
  annotationId?: string;
}
