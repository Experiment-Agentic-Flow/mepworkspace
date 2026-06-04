export interface FieldValueRec {
  setFieldValue: (fieldName: string, value: any) => any;
  getFieldValue: (fieldName: string) => any;
}
