import { DataType } from '@grapecity/wijmo';
import { CostCenter } from "libs/twine-libraries/src/lib/models/viewmodel/costcenter";
import { CostType } from "libs/twine-libraries/src/lib/models/viewmodel/costtype";

export class FieldUtils {
    static  getFieldValue(item: Object, fieldName: string): number |string | boolean | Date {
        // TODO: FieldUtils.getValueFromPropertyPath(item, fieldName);
       if (item.hasOwnProperty(fieldName))
            return item[fieldName];

        return undefined;
    }

    static setFieldValue(item: Object, fieldName: string, value: number | string | boolean | Date) {
        // TODO: FieldUtils.setValueFromPropertyPath(item, fieldName, newValue);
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
        const lookFor = ("displayName" + fieldName).toLowerCase();
            
        const match = Object.keys(item).firstOrDefault(key => key.toLowerCase() === lookFor);
    
        if (match) {
            const displayName = item[match]; 
            if (displayName && typeof displayName === "string")
                return displayName;
        }

        return undefined;
    }

    static composeCostPath(costType: CostType | string, costCenter?: CostCenter | string, fieldNameOpt?: string): string {
        const costTypeCode = typeof(costType) === "string" ? costType : costType.code;
        let path = "costs.";
        
        path += FieldUtils.composeCostKey(costType, costCenter);

        if (fieldNameOpt)
            path += "." + fieldNameOpt;

        return path;
    }

    static composeCostKey(costType: CostType | string, costCenter?: CostCenter | string): string {
        const costTypeCode = typeof(costType) === "string" ? costType : costType.code;
        let costCenterName = "";
        let key = "";
        
        if (costCenter)
            costCenterName = typeof(costCenter) === "string" ? costCenter : costCenter.name;
        
        if (costCenter)
            key += costTypeCode + "@" + costCenterName;
        else
            key += costTypeCode;
        
        return key;
    }
    
    static splitCostKey(key: string) {
        return key.split("@");
    }
}