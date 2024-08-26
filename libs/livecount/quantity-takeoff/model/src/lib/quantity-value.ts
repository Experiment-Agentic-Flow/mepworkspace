export interface QuantityValue {
  quantityTakeoffId: string;
  value: number;
  annotationId?: string;
  isReadOnly?: boolean;
  hasAnnotation?: boolean;
}