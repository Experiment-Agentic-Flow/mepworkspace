export class TableValidateInputField {
  testChangedValue: (item: object, fieldName: string, newValue: any) => { errorCode: string; errorArgs: object };
}
