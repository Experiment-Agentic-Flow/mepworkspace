import { DataType } from '@grapecity/wijmo';
export { DataType };


  // bitmap representation of DataType, suitable for representing a set of DataTypes
  export enum DataTypeMask {
    // tslint:disable: no-bitwise
    None = 0,
    Object = (1 << DataType.Object),
    String = (1 << DataType.String),
    Number = (1 << DataType.Number),
    Date = (1 << DataType.Date),
    Boolean = (1 << DataType.Boolean),
    All = ((1 << DataType.String) | (1 << DataType.Number) | (1 << DataType.Date) | (1 << DataType.Boolean)),
    AllButBoolean = ((1 << DataType.String) | (1 << DataType.Number) | (1 << DataType.Date) | (1 << DataType.Object))
}

export class DataTypeUtils {
     static defaultValueFromDataType(dataType: DataType) : any {
        let result: any = "";

        if (dataType === DataType.Number) {
            result = 0;
        } else if (dataType === DataType.Boolean) {
            result = false;
        } else if (dataType === DataType.Object) {
            result = {};
        } else if (dataType === DataType.Array) {
            result = [];
        } else if (dataType === DataType.Date) {
            result = new Date();
        }

        return result;
    }   

    static typeofTextFromDataType(dataType: DataType) : string {
        let result = "";

        if (dataType === DataType.Number) {
            result = typeof 0;
        } else if (dataType === DataType.Boolean) {
            result = typeof false;
        } else if (dataType === DataType.String) {
            result = typeof "";
        } else if (dataType === DataType.Object) {
            result = typeof {};
        } else if (dataType === DataType.Array) {
            result = typeof [];
        } else if (dataType === DataType.Date) {
            result = ""; // edge case...
        }

        return result;
    }

    static getDataTypesFromMask(mask: number): DataType[] {
        const dataTypes: DataType[] = [];
        if (mask & DataTypeMask.String)
            dataTypes.push(DataType.String);
        if (mask & DataTypeMask.Number)
            dataTypes.push(DataType.Number);
        if (mask & DataTypeMask.Boolean)
            dataTypes.push(DataType.Boolean);
        if (mask & DataTypeMask.Date)
            dataTypes.push(DataType.Date);
        if (mask & DataTypeMask.Object)
            dataTypes.push(DataType.Object);
        
        return dataTypes;
    }

    static getMaskFromDataTypes(dataTypes: DataType[]): number {
        let mask = 0;

        dataTypes.forEach(dt => {
            if (dt === DataType.String)
                mask = (mask | DataTypeMask.String);
            else if (dt === DataType.Number)
                mask = (mask | DataTypeMask.Number);
            else if (dt === DataType.Boolean)
                mask = (mask | DataTypeMask.Boolean);
            else if (dt === DataType.Date)
                mask = (mask | DataTypeMask.Date);
           else if (dt === DataType.Object)
                mask = (mask | DataTypeMask.Object);
        });

        return mask;
    }

    static dataTypeMatchesMask(dataType: DataType, dataTypeMask: DataTypeMask): boolean {
        let matches = false;

        if (dataType === DataType.String)
            matches = (dataTypeMask & DataTypeMask.String) !== 0;
        else if (dataType === DataType.Number)
            matches = (dataTypeMask & DataTypeMask.Number) !== 0;
        else if (dataType === DataType.Boolean)
            matches = (dataTypeMask & DataTypeMask.Boolean) !== 0;
        else if (dataType === DataType.Date)
            matches = (dataTypeMask & DataTypeMask.Date) !== 0;
       else if (dataType === DataType.Object)
            matches = (dataTypeMask & DataTypeMask.Object) !== 0;

        return matches;
    }    
}
