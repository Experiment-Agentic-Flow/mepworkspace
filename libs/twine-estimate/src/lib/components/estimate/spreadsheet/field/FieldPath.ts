export class FieldPath {

    // This is a simple static class with functions that take a string like "subrecord.name"
    // (which represents an object path) and a object and set or get the value that the path describes.
    // So if the object you pass in is a record with property that is "subrecord" and subrecord has
    // a "name" field, this will let you access the name field.

    // so that we don't constantly have to split object paths into string arrays, cache them here
    private static objectPathMap = new Map<string, (string | number)[]>();

    static getObjectPathAsPartArray(fieldName: string): (string | number)[] {
        let parts = FieldPath.objectPathMap.get(fieldName);
        if (parts == undefined) {
            if (fieldName.indexOf("[") > 0) {
                fieldName = fieldName.replace("[", ".");
                fieldName = fieldName.replace("]", "");
            }
            parts = fieldName.split(".");
            for (let ix = 0; ix < parts.length; ++ix) {
                let part = parts[ix] as string;
                if (part[0] >= "0" && part[0] <= "9") {
                    let index = parseInt(part);
                    if (!isNaN(index)) {
                        parts[ix] = index;
                    }
                }
            }

            FieldPath.objectPathMap.set(fieldName, parts);
        }

        // TS or Resharper having trouble here, we will cast to quite it. 
        return parts as (string | number)[];
    }

    static getValueFromPropertyPath(dataItem: object, fieldName: string): object | undefined {
        if (dataItem == undefined || fieldName == undefined)
            return undefined;

        let havePath = fieldName.indexOf(".") > 0;
        if (!havePath)
            havePath = fieldName.indexOf("[") > 0;

        if (havePath) {
            const parts = FieldPath.getObjectPathAsPartArray(fieldName);
            let obj = dataItem;

            for (let ix = 0; ix < parts.length; ++ix) {
                const part = parts[ix];
                if (obj == undefined || typeof obj != "object" || obj[part] == undefined) // || !obj.hasOwnProperty(part))
                    return undefined;

                obj = obj[part];
            }

            return obj;
        }

        return dataItem[fieldName];
    }

    // returns the object that had the property set (normally dataItem, may be a descendant property of dataItem)
    static setValueFromPropertyPath(dataItem: object, fieldName: string, value: any/*DVRBCB, createPath: boolean = true*/): any {
        if (dataItem == undefined || fieldName == undefined)
            return undefined;

        let havePath = fieldName.indexOf(".") > 0;
        if (!havePath)
            havePath = fieldName.indexOf("[") > 0;

        if (havePath) {
            const parts = FieldPath.getObjectPathAsPartArray(fieldName);
            let obj = dataItem;
            let part: string | number = "";

            for (let ix = 0; ix < parts.length; ++ix) {
                part = parts[ix];
                if (obj == undefined || typeof obj != "object" || obj[part] == undefined) { // || !obj.hasOwnProperty(part.toString())) {
                    // DVRBCBif (!createPath || !obj)
                    if ( ! obj || typeof obj != "object")
                       return undefined;

                    if (ix < parts.length - 1)
                        obj[part] = {};
                }

                if (ix === parts.length - 1)
                    break;

                obj = obj[part];
            }

            obj[part] = value;
            return obj;
        }

        dataItem[fieldName] = value;
        return dataItem;
    }

    // returns the object that had the property set (normally dataItem, may be a descendant property of dataItem)
    static resolveRecordAndPropertyPath(dataItem: object, fieldName: string): { record: any, fieldName: string } | undefined {
        if (dataItem == undefined)
            return undefined;

        let havePath = fieldName.indexOf(".") > 0;
        if (!havePath)
            havePath = fieldName.indexOf("[") > 0;

        if (havePath) {
            const parts = FieldPath.getObjectPathAsPartArray(fieldName);
            let obj = dataItem;
            let part: string | number = "";

            for (let ix = 0; ix < parts.length; ++ix) {
                part = parts[ix];
                if (obj == undefined || typeof obj != "object")
                    return undefined;

                if (obj[part] == undefined) { //!obj.hasOwnProperty(part.toString())) {

                    if (ix < parts.length - 1)
                        obj[part] = {};
                }

                if (ix === parts.length - 1)
                    break;

                obj = obj[part];
            }

            return { record: obj, fieldName: part.toString() };
        }

        return { record: dataItem, fieldName: fieldName };
    }

   static makeObjectPath(string1: string, string2: string, string3?: string, string4?: string): string {
        let path = string1;

        if (string2 != undefined)
            path += "." + string2;

        if (string3 != undefined)
            path += "." + string3;

        if (string4 != undefined)
            path += "." + string4;

        return path;
    }

    static getObjectPathLength(path: string): number {
        if (path == undefined)
            return 0;

        return path.split(".").length;
    }
  
    // this is a little trick to allow you to write something like 
    //    if (fieldName == FieldPath.nameof<SomeClass>("total"))
    // rather than 
    //    if (fieldName == "total")
    //
    // with thepoint being that is the property name on SomeClass changes 
    // from, say "total" to "totals", this will cause a typescript compiler error on FieldPath.nameof()

    static nameof = <T>(name: keyof T) => name;
}
