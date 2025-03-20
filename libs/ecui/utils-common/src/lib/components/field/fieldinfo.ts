export interface FieldValueGetter {
    getFieldValue: (rec: object, fieldName: string) => any;
}

export interface FieldValueSetter {
    setFieldValue: (rec: object, fieldName: string, value) => any;
}

export interface FieldValueRec {
    setFieldValue: (fieldName: string, value: any) => any;
    getFieldValue: (fieldName: string) => any;
}
