import { DataType } from 'wijmo/wijmo';

export class FieldUtils {
    static  getFieldValue(item: Object, fieldName: string): number |string | boolean | Date {
        // TODO: FieldUtils.getValueFromPropertyPath(item, fieldName);
       if (item.hasOwnProperty(fieldName))
            return item[fieldName];

        return undefined;
    }

    static setFieldValue(item: Object, fieldName: string, value: number | string | boolean | Date) {
       // TODO: FieldUtils.setValueFromPropertyPath(item, fieldName, newValue);
       if (item.hasOwnProperty(fieldName))
            item[fieldName] = value;
    }

    static defaultValueFromDataType(dataType: DataType) : any {
        let result: any = "";

        if (dataType === DataType.Number) {
            result = 0;
        } else if (dataType === DataType.Boolean) {
            result = false;
        } else if (dataType === DataType.Object) {
            result = undefined;
        }

        return result;
    }
}