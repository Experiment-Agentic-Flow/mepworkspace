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

    // This goes through an items's field's of the form displayNameXXX and returns that value of the one
    // that matches the passsed-in fieldname (case insensitive).  For example, the fieldName "conversion" would match the
    // property "displayNameConversion" and return the value of that property.
    // Return undefined if no matching defined entry is found
    static displayNameFromFieldName(item: Object, fieldName: string): string | undefined {
        const lookFor = ("displayName" + fieldName).toLocaleLowerCase();
            
        const match = Object.keys(item).firstOrDefault(key => key.toLocaleLowerCase() === lookFor);
    
        if (match) {
            const displayName = item[match]; 
            if (displayName && typeof displayName === "string")
                return displayName;
        }

        return undefined;
    }

}