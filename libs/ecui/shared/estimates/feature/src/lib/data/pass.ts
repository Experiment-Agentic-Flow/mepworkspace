export enum PassType {
  Add = 'add',
  Subtract = 'subtract',
  Replace = 'replace',
  Remove = 'remove',
  Edit = 'edit',
  Update = 'update',
  Initial = 'initial', // this is for cases where an EstimateItem starts with a non-zero Takeoff Qty.
  New = 'new', // not a real pass type, just for places where we don't have a pass yet
}

export class PassValue {
  public valueName?: string;
  public drawingId?: string;
  public annotationId?: string;

  constructor(
    public name: string,
    public unit: string,
    public value: number,
    valueName?: string, // this is for variables with choices
    drawingId?: string,
    annotationId?: string
  ) {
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
}

export class Pass {
  static passNumberFieldNamePrefix = 'passNumber_';

  passNumber: number;
  type: PassType;
  remark: string;
  formulaId: string;
  values: PassValue[];
  result: PassValue; // don't need the name, but it is nice that result is the same type as the values.  Name will be blank

  constructor(passType = PassType.Add, passNumber = 0) {
    this.passNumber = passNumber;
    this.type = passType;
    this.remark = '';
    this.values = [];
    this.result = new PassValue('', '', 0);
  }

  static composePassNumberFieldName(passNumber: number): string {
    return Pass.passNumberFieldNamePrefix + passNumber?.toString().replace('.', '_');
  }

  static decomposePassNumberFieldName(fieldName: string): number {
    let passNumber = 0;
    if (fieldName.startsWith(Pass.passNumberFieldNamePrefix)) {
      const passNumberString = fieldName.substring(Pass.passNumberFieldNamePrefix.length).replace('_', '.');
      passNumber = parseFloat(passNumberString);
      if (isNaN(passNumber)) {
        passNumber = 0;
      }
    }

    return passNumber;
  }

  static clone(cloneFrom: Pass): Pass {
    const pass = new Pass(cloneFrom.type, cloneFrom.passNumber);
    pass.remark = cloneFrom.remark;
    if (cloneFrom.values) {
      cloneFrom.values.forEach((v) => {
        pass.values.push(new PassValue(v.name, v.unit, v.value, v.valueName, v.drawingId, v.annotationId));
      });
    }

    pass.result = new PassValue(
      cloneFrom.result.name,
      cloneFrom.result.unit,
      cloneFrom.result.value,
      cloneFrom.result.valueName,
      cloneFrom.result.drawingId,
      cloneFrom.result.annotationId
    );
    pass.formulaId = cloneFrom.formulaId;

    return pass;
  }
}
