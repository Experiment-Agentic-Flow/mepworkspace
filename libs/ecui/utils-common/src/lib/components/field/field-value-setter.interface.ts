export interface FieldValueSetter {
  setFieldValue: (rec: object, fieldName: string, value) => any;
}
