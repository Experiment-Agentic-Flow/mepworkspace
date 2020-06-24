import { FieldInfoBase, FieldValueGetter } from "./FieldInfo"
import { FieldPath } from "./FieldPath"
import { SortCompare, SortCompareMode } from './SortInfo'

import { DataType } from "./DataType"
import { LocaleFormats } from '../util/Region'

export class FieldUtils {

    private static _comparisonLocale = 'en'; 
    private static _comparisonCollator = new Intl.Collator(FieldUtils._comparisonLocale, { sensitivity: "variant" }); 
    private static _comparisonCollatorSmartNumber = new Intl.Collator(FieldUtils._comparisonLocale, { sensitivity: "variant", numeric: true }); 

    // TODO: LOC we need a setting to let user control this behavior
    static set comparisonLocale(comparisonLocale: string) {
        FieldUtils._comparisonCollator = new Intl.Collator(comparisonLocale, { sensitivity: "variant" }); 
        FieldUtils._comparisonCollatorSmartNumber = new Intl.Collator(comparisonLocale, { sensitivity: "variant", numeric: true }); 
    }
    
    // TODO: LOC we need a setting to let user control this behavior
    static get comparisonLocale(): string {
        return FieldUtils._comparisonLocale;
    }

    static getFieldNameAsCurlyKey(fieldName: string): string {

        return "{{" + fieldName + "}}";
    }

    // This takes a string like "{{wbsItems.Division.code}} : {{wbsItems.Division.name}}" and replaces the keys with 
    // values using valueGetter.getFieldValue().  Example: "3000 : Concrete"
    static resolveFieldNameCurlyKeys(valueRec: object, valueGetter: FieldValueGetter | undefined, input: string, dataTypeOutput: DataType, dataTypeMap?: { [fieldName: string]: DataType }): string | number | boolean {
        let output: string = "";
        let index: number = 0;
        const length = input.length;

        while (index < length) {
            let keywordStart = input.indexOf("{{", index);
            let keywordEnd;

            if (keywordStart >= 0) {
                output += input.substr(index, keywordStart - index);
                keywordEnd = input.indexOf("}}", keywordStart);
            } else {
                output += input.substr(index);
                break;
            }

            // TODO throw an exception?
            // attempt to fix badly formed keywords with no closing "}} by assuming a missing "}}" at the end
            if (keywordStart >= 0 && keywordEnd < 0) {
                keywordEnd = length;
            }

            let fieldName = input.substr(keywordStart + 2, (keywordEnd - keywordStart) - 2);

            fieldName = fieldName.replace(" ", ""); // remove stray spaces from fieldname

            let value: any = /*DVRBCB valueGetter ? valueGetter.getFieldValue(valueRec, fieldName) :*/ FieldPath.getValueFromPropertyPath(valueRec, fieldName);
            let typeofValue = typeof value;

            if (typeofValue === "undefined") {
                if (dataTypeMap && dataTypeMap[fieldName]) {
                    let dataTypeValue = dataTypeMap[fieldName];
                    if (dataTypeValue === DataType.Number) {
                        value = 0;
                    } else if (dataTypeValue === DataType.Boolean) {
                        value = false;
                    } else {
                        value = "";
                    }
                }
                
                typeofValue = typeof value;
            }

            if (typeofValue === "number" && dataTypeOutput === DataType.String) {
                value = LocaleFormats.getFormattedNumberText(value, "V4:Z+", valueRec/*DVRBCB , valueGetter*/); // TODO we will use a default format for now
            } else if (typeof value === "boolean" && dataTypeOutput === DataType.String) {
                value = value ? "true" : "false";  // TODO : localize
            }

            if (value)
                output += value.toString();

            index = keywordEnd + 2;
        }

        if (dataTypeOutput === DataType.Number || dataTypeOutput === DataType.Boolean)
            output = eval(output);

        return output;
    }

    // This takes a string like "{{takeoffQuantity}} : {{takeoffUnit}}" and returns an array of the keys, i.e.  [ "takeoffQuantity", "takeoffUnit"]
    static getCurlyKeyFieldNames(input: string): string[] {
        let fieldNames: string[] = [];
        let index: number = 0;
        const length = input.length;

        while (index < length) {
            let keywordStart = input.indexOf("{{", index);
            let keywordEnd;

            if (keywordStart >= 0) {
                keywordEnd = input.indexOf("}}", keywordStart);
            } else {
                break;
            }

            // TODO throw an exception?
            // attempt to fix badly formed keywords with no closing "}} by assuming a missing "}}" at the end
            if (keywordStart >= 0 && keywordEnd < 0) {
                keywordEnd = length;
            }

            const fieldName = input.substr(keywordStart + 2, (keywordEnd - keywordStart) - 2);
            fieldNames.push(fieldName);

            index = keywordEnd + 2;
        }

        return fieldNames;
    } 

    static getFieldDisplayName(fields: FieldInfoBase[], fieldName: string): string {
        let displayName = fieldName; // fallback position is to just use the field name, not ideal but better than blank
        if (fields) {
            let fieldInfo = fields.find((f) => f.fieldName == fieldName);
            if (fieldInfo)
                displayName = fieldInfo.fieldDisplayName;
        }

        return displayName;
    }


    public static compareFields(entity1: object, entity2: object, sortInfo: SortCompare[], fieldGetter?: (rec: object, fieldName: string) => any, orderOverride?: (rec: object, fieldName: string, value: any) => number): number {
        let cmp = 0;
        let ix;
        const numberOfFields = sortInfo.length;

        if (entity2 == undefined)
            return 1;

        if (! fieldGetter)
            fieldGetter = FieldPath.getValueFromPropertyPath;

        for (ix = 0; ix < numberOfFields && cmp === 0; ix++) {
            const fieldName = sortInfo[ix].fieldName;
            const descending = sortInfo[ix].descending;
            const nonSmartNumber = sortInfo[ix].compareMode == SortCompareMode.NonSmartNumber;
            const nonLocale = sortInfo[ix].compareMode == SortCompareMode.NonLocale;
            const value1 = fieldGetter(entity1, fieldName);
            const value2 = fieldGetter(entity2, fieldName);

            if (value1 === value2)
                continue;

            if (orderOverride) {
                cmp = orderOverride(entity1, fieldName, value1);
                if (cmp) {
                    if (descending)
                        cmp = -cmp;
                    break;
                }
                cmp = -orderOverride(entity2, fieldName, value2);
                if (cmp) {
                    if (descending) 
                        cmp = -cmp;
                    break;
                }
            }

            const typeofValue1 = typeof value1;
            const typeofValue2 = typeof value2;

            const missingValue1 = (typeofValue1 === "undefined" || value1 == null);
            const missingValue2 = (typeofValue2 === "undefined" || value2 == null);

            if (missingValue1 && missingValue2)
                continue;

            if (missingValue1) {
                cmp = -1;

                if (descending)
                    cmp = -cmp;
                
                break;
            }

            if (missingValue2) {
                cmp = 1;
                if (descending)
                    cmp = -cmp;

                break;
            }

            // handle strings
            if (typeofValue1 === "string" &&
                typeofValue2 === "string") {
                const string1 = value1 as string;
                const string2 = value2 as string;
                if (string1 == "" && string2 != "") {
                    cmp = -1;
                } else if (string1 != "" && string2 == "") {
                    cmp = 1;
                } else if (nonSmartNumber) {
                    cmp = FieldUtils._comparisonCollator.compare(string1, string2);
                    if (cmp < 0)
                        cmp = -1;
                    else if (cmp > 0)
                        cmp = 1;
                } else if (nonLocale) {
                    cmp = string1 < string2 ? -1 : (string1 > string2 ? 1 : 0);
                } else {
                    cmp = FieldUtils._comparisonCollatorSmartNumber.compare(string1, string2);
                    if (cmp < 0)
                        cmp = -1;
                    else if (cmp > 0)
                        cmp = 1;
                }

                if (cmp === 0)
                    continue;

                if (descending)
                    cmp = -cmp;

                break;
            }

            // handle non-strings
            let number1 = 0;
            let number2 = 0;
            let numberCompare = false;

            if (typeofValue1 === "number" &&
                typeofValue2 === "number") {
                number1 = value1 as number;
                number2 = value2 as number;
                numberCompare = true;
            }

            if (typeofValue1 === "boolean" &&
                typeofValue2 === "boolean") {
                // we can use the same logic as 'number', using 0 for false and 1 for true
                number1 = value1 ? 1 : 0;
                number2 = value2 ? 1 : 0;
                numberCompare = true;
            }

            if (value1 instanceof Date &&
                value2 instanceof Date) {
                // we can use the same logic as 'number', using Date's valueOf() which returns milliseconds before or after 01-Jan-1970,
                number1 = value1.valueOf();
                number2 = value2.valueOf();
                numberCompare = true;
            }


            if (numberCompare) {

                if (number1 == 0 && number2 != 0) {
                    cmp = -1;
                } else if (number1 != 0 && number2 == 0) {
                    cmp = 1;
                } else {
                    if (number1 < number2)
                        cmp = -1;
                    else if (number1 > number2)
                        cmp = 1;
                }
                
                if (cmp === 0)
                    continue;

                if (descending)
                    cmp = -cmp;
                
                break;
            
            } else {
                // catch anything missed by above
                if (value1 < value2) {
                    cmp = -1;
                } else if (value1 > value2) {
                    cmp = 1;
                }

                if (cmp === 0)
                    continue;

                if (descending)
                    cmp = -cmp;

                break;
            }
        }

        // we actual return negative, positive, or 0, where the non-zero value indicates at which index the diff was found
        // this can be useful information
        return cmp * (ix+1);
    }

    // access to compareFields for a simple value comparison.  This will get you locale-specific rules
    public static compareValues(value1: string | number | boolean | Date, value2:  string | number | boolean | Date, descending?: boolean, compareMode?: SortCompareMode): number {
        let cmp = 0;
        let sort: SortCompare = { fieldName: "value", descending: descending == undefined ? false: descending, compareMode: compareMode == undefined ? SortCompareMode.Normal: compareMode };

        cmp = FieldUtils.compareFields({ value: value1 }, { value: value2 }, [sort]);
        return cmp;
    }
}