export class VariableValue {
  name: string;
  value: number;
  valueName: string;
  unit: string;
  drawingId: string;
  annotationId: string;

  constructor(
    name: string,
    value: number,
    unit: string,
    valueName?: string,
    drawingId?: string,
    annotationId?: string
  ) {
    this.name = name;
    this.unit = unit;
    this.value = value;
    if (valueName) {
      this.valueName = valueName;
    }
    if (drawingId) {
      this.drawingId = drawingId;
    }
    if (annotationId) {
      this.annotationId = annotationId;
    }
  }

  static same(variableValue1: VariableValue, variableValue2: VariableValue) {
    if ((variableValue1.value ?? 0) != (variableValue2.value ?? 0)) {
      return false;
    }

    if ((variableValue1.unit ?? '') != (variableValue2.unit ?? '')) {
      return false;
    }

    if ((variableValue1.valueName ?? '') != (variableValue2.valueName ?? '')) {
      return false;
    }

    if ((variableValue1.annotationId ?? '') != (variableValue2.annotationId ?? '')) {
      return false;
    }

    if ((variableValue1.drawingId ?? '') != (variableValue2.drawingId ?? '')) {
      return false;
    }

    return true;
  }
}
