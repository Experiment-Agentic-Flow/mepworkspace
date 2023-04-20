export class FieldPath {

    // This is a simple static class with functions that take a string like "subrecord.name"
    // (which represents an object path) and a object and set or get the value that the path describes.
    // So if the object you pass in is a record with property that is "subrecord" and subrecord has
    // a "name" field, this will let you access the name field.

    // so that we don't constantly have to split object paths into string arrays, cache them here
    private static objectPathMap = new Map<string, (string | number)[]>();

    static getObjectPathAsPartArray(fieldName: string): (string | number)[] {
        let parts = FieldPath.objectPathMap.get(fieldName);
        if (parts === undefined) {
            if (fieldName.indexOf("[") > 0) {
                fieldName = fieldName.replace("[", ".");
                fieldName = fieldName.replace("]", "");
            }
            parts = fieldName.split(".");
            for (let ix = 0; ix < parts.length; ++ix) {
                const part = parts[ix] as string;
                if (part[0] >= "0" && part[0] <= "9") {
                    // tslint:disable-next-line: radix
                    const index = parseInt(part);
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

    static getValueFromPropertyPath(dataItem: object, fieldName: string): any {
        if (dataItem === undefined || fieldName === undefined)
            return undefined;

        let havePath = fieldName.indexOf(".") > 0;
        if (!havePath)
            havePath = fieldName.indexOf("[") > 0;

        if (havePath) {
            const parts = FieldPath.getObjectPathAsPartArray(fieldName);
            let obj = dataItem;

            for (let ix = 0; ix < parts.length; ++ix) {
                const part = parts[ix];
                if (obj === undefined || typeof obj !== "object" || obj[part] === undefined) // || !obj.hasOwnProperty(part))
                    return undefined;

                obj = obj[part];
            }

            return obj;
        }

        return dataItem[fieldName];
    }

    // returns the object that had the property set (normally dataItem, may be a descendant property of dataItem)
    static setValueFromPropertyPath(dataItem: object, fieldName: string, value: any/*DVRBCB, createPath: boolean = true*/): any {
        if (dataItem === undefined || fieldName === undefined)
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
                if (obj === undefined || typeof obj !== "object" || obj[part] === undefined) { // || !obj.hasOwnProperty(part.toString())) {
                    // DVRBCBif (!createPath || !obj)
                    if ( ! obj || typeof obj !== "object") {
                        return undefined;
                    }

                    if (ix < parts.length - 1) {
                        obj[part] = {};
                    }
                }

                if (ix === parts.length - 1) {
                    break;
                }
                obj = obj[part];
            }

            if (value !== undefined) 
                obj[part] = value;
            else if (obj[part])
                delete obj[part];

            return obj;
        }

        if (value !== undefined)
            dataItem[fieldName] = value;
        else
            delete dataItem[fieldName];

        return dataItem;
    }

    // returns the object that had the property set (normally dataItem, may be a descendant property of dataItem)
    static resolveRecordAndPropertyPath(dataItem: object, fieldName: string): { record: any, fieldName: string } | undefined {
        if (dataItem === undefined)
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
                if (obj === undefined || typeof obj !== "object")
                    return undefined;

                if (obj[part] === undefined) { //!obj.hasOwnProperty(part.toString())) {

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

   static makeObjectPath(string1: string, string2?: string, string3?: string, string4?: string): string {
        let path = string1;

        if (string2 !== undefined)
            path += "." + string2;

        if (string3 !== undefined)
            path += "." + string3;

        if (string4 !== undefined)
            path += "." + string4;

        return path;
    }

    static getObjectPathLength(path: string): number {
        if (path === undefined)
            return 0;

        return path.split(".").length;
    }

    // this returns 0 for not matching at all, or positive number of parts that matched
    static matchPartialPaths(string1: string, string2: string): number {
        if (string1 == string2)
            return string1.split(".").length; // this will be 1 plus the number of '.' present

        // both paths are not dotted, then failing to match above means they are not the same
        if (string1.indexOf(".") < 0 && string2.indexOf(".") < 0)
            return 0;
        
        const string1Parts = string1.split(".");
        const string2Parts = string2.split(".");
        const count = Math.min(string1Parts.length, string2Parts.length);

        let result = 0;
        for (let index = 0; index < count; ++index) {
            if (string1Parts[index] != string2Parts[index]) {
              break;
            }
            
            result = index + 1;
        }

        return result;
    }

    static getPartialObjectPath(path: string, count: number): string {
        if (path === undefined)
            return "";
      
        let parts = path.split(".");
        if (count > parts.length)
          count = parts.length;

        let newParts = [];
        for (let index = 0; index < count; ++index) {
            newParts.push(parts[index]);
        }

        return newParts.join(".");
    }


    static combinePathArrays(pathArray1: string[], pathArray2: string[]): string[] {
      let pathArray = [];
      if (pathArray1 && Array.isArray(pathArray1))
        pathArray = [...pathArray1];

      if (pathArray2 && Array.isArray(pathArray2))
        pathArray2.forEach(path => { 
            if (pathArray.indexOf(path) < 0) 
              pathArray.push(path);
        });

      return pathArray;
    }    

    // return 0 on empty string else the number of parts in the path
    static countPathParts(path: string): number {
      let count = path ? 1 : 0;
      for (let ix = 0; ix < path.length; ++ix) {
        const char = path.charAt(ix);
        if (char === '.' || char === '[')
          ++count;
      }
      return count;
     
    }
    
    static sortPropertyPaths(paths: string[]): string[] {
      paths.sort((a, b) => {
          return FieldPath.countPathParts(a) - FieldPath.countPathParts(b); 
      });

      return paths;
    }

    static getPropertyPathsFromObject(obj: object, maxDepth?: number, soFar?: string): string[] {
      if (maxDepth == undefined)
          maxDepth = 10; // prevent infinite loop, we are unlikely to ever go deeper than 5 levels

      return FieldPath.getPropertyPathsFromObject2(obj, maxDepth, soFar);
    }

    static getPropertyPathsFromObject2(obj: object, maxDepth?: number, soFar?: string): string[] {
      let fieldNames: string[] = [];
      const nextMaxDepth = maxDepth == undefined ? undefined : maxDepth - 1;

      if ( ! obj)
          return [];

      if (nextMaxDepth === 0) {
        let breakhere = 0;
      }

      Object.keys(obj).forEach(fieldName => {
        const typeOfField = typeof obj[fieldName]; //careful here: typeof null === "object"
        const isArrayField = Array.isArray(obj[fieldName]);
        
        //typeof null === "object", but wbs unit is initially null instead of ""
        const isData = obj[fieldName] === null || typeOfField != "object" || isArrayField;

        if (isData || nextMaxDepth === 0) {
              let fieldNameToAdd = soFar ? FieldPath.makeObjectPath(soFar, fieldName) : fieldName;
              fieldNames.push(fieldNameToAdd);
          } else {
              let nextSoFar = soFar ? FieldPath.makeObjectPath(soFar, fieldName) : fieldName;
              let recursed = this.getPropertyPathsFromObject2(obj[fieldName], nextMaxDepth, nextSoFar);
              fieldNames = fieldNames.concat(recursed);
          }
      });

      return fieldNames;
    }

    // this is for property names and such, not translated text!
    static downCaseIdentifierFirstCharacter(text: string) {
      if (text && text.length && text[0] >= "A" && text[0] <= "Z") {
        text = text[0].toLowerCase() + text.substring(1);
      }

      return text;
    }

    // this is a little trick to allow you to write something like
    //    if (fieldName == FieldPath.nameof<SomeClass>("total"))
    // rather than
    //    if (fieldName == "total")
    //
    // with thepoint being that is the property name on SomeClass changes
    // from, say "total" to "totals", this will cause a typescript compiler error on FieldPath.nameof()

    static nameof = <T>(name: keyof T) => name as string;
}
