export interface FieldValueGetter {
  getFieldValue: (rec: object, fieldName: string) => any;
}
