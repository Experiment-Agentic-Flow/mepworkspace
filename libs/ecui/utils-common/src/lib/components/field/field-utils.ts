import { FieldInfo, FieldInfoBase, FieldValueGetter, ValueToText } from "./fieldinfo"
import { SortCompare, SortCompareMode } from './sortinfo'
import { TwineException } from "../common/twineexception";
import { DataType } from '@mescius/wijmo';
import { FieldPath } from "./fieldpath";
import { FormatParse } from "../localization/formatparse";
import { Guid } from "guid-typescript";

export class FieldUtils {

    private static _comparisonLocale = 'en';
    private static _comparisonCollator = new Intl.Collator(FieldUtils._comparisonLocale, { sensitivity: "variant" });
    private static _comparisonCollatorSmartNumber = new Intl.Collator(FieldUtils._comparisonLocale, { sensitivity: "variant", numeric: true });
    private static _comparisonCollatorBase = new Intl.Collator(FieldUtils._comparisonLocale, { sensitivity: "base", numeric: false });
    private static _comparisonCollatorBaseSmartNumber = new Intl.Collator(FieldUtils._comparisonLocale, { sensitivity: "base", numeric: true });

    // TODO: LOC we need a setting to let user control this behavior
    static set comparisonLocale(comparisonLocale: string) {
        FieldUtils._comparisonCollator = new Intl.Collator(comparisonLocale, { sensitivity: "variant" });
        FieldUtils._comparisonCollatorSmartNumber = new Intl.Collator(comparisonLocale, { sensitivity: "variant", numeric: true });
        FieldUtils._comparisonCollatorBase = new Intl.Collator(comparisonLocale, { sensitivity: "base", numeric: false });
        FieldUtils._comparisonCollatorBaseSmartNumber = new Intl.Collator(comparisonLocale, { sensitivity: "base", numeric: true });
    }

    // TODO: LOC we need a setting to let user control this behavior
    static get comparisonLocale(): string {
        return FieldUtils._comparisonLocale;
    }

    static createGuidString() {
      return Guid.create().toString();
    }
        
    static  getFieldValue(item: Object, fieldName: string): number |string | boolean | object {
        return FieldPath.getValueFromPropertyPath(item, fieldName);
        //if (item.hasOwnProperty(fieldName))
        //     return item[fieldName];
        //
        //return undefined;
    }

    static findTextIn(findIn: string, textToFind: string, matchCase: boolean, matchWholeWord: boolean) : boolean {
      if (!matchCase) {
          findIn = FieldUtils.toLocaleLowerCase(findIn);
      }
  
      // for case-insensitive, textToFind must already have been converted to lower case when passed in (for efficiency)
      const ix = findIn.indexOf(textToFind);
  
      if (!matchWholeWord)
          return ix >= 0;
      
      if (ix < 0)
          return false;
  
      //whole word
      const lengthOfFind = textToFind.length;
      const lengthOfFindIn = findIn.length;
      const before = ix === 0 || !findIn[ix-1].isAlphaNumeric();
      const after = ix + lengthOfFind === lengthOfFindIn || !findIn[ix+lengthOfFind].isAlphaNumeric();
      return before && after;
    }

    static toCapitalized(text: string) {
      const cap = (text.substring(0, 1)).toUpperCase() + text.substring(1);

      return cap;
    }

    static toLocaleCapitalized(text: string) {
      const locale = FieldUtils._comparisonLocale;
      if (locale === "en" || locale.startsWith("en-"))
          return FieldUtils.toCapitalized(text);

      return (text.substring(0, 1)).toLocaleUpperCase(locale) + text.substring(1);
    }


    static toLocaleNumberString(value: number): string {
        if ( ! value)
            return "0";

        let stringValue: string;
        const locale = FieldUtils.comparisonLocale;
        if (locale === "en" || locale.startsWith("en-"))
            stringValue = FormatParse.getFormattedNumberText(value, '');
        else
            stringValue = value.toLocaleString(locale);

        return stringValue;
    }

    static sameLocaleLowerCase(text1: string, text2: string) {
        if (text1 == undefined)
            text1 = "";
        else 
            text1 = text1.toLocaleLowerCase(FieldUtils._comparisonLocale)

        if (text2 == undefined)
            text2 = "";
        else
            text2 = text2.toLocaleLowerCase(FieldUtils._comparisonLocale);

        return text1 === text2;
    }

    static toLocaleLowerCase(text: string) {
      if ( ! text)
        return "";

      const locale = FieldUtils._comparisonLocale;
      if (locale === "en" || locale.startsWith("en-"))
          return text.toLowerCase();

      return text.toLocaleLowerCase(locale);
    }

    static toLocaleUpperCase(text: string) {
      const locale = FieldUtils._comparisonLocale;
      if (locale === "en" || locale.startsWith("en-"))
          return text.toUpperCase();

      return text.toLocaleUpperCase(locale);
    }


    static hasOwnPropertyOrGetter(obj: object, prop: string): boolean {
        if (obj.hasOwnProperty(prop))
          return true;
        
        const protoType = Object.getPrototypeOf(obj);
        const desc = Object.getOwnPropertyDescriptor(protoType, prop);
    
        return desc?.get != undefined;
      }
    
    static setFieldValue(item: Object, fieldName: string, value: number | string | boolean | Date) {
        FieldPath.setValueFromPropertyPath(item, fieldName, value);
        //item[fieldName] = value;
    }

    static getFieldNameAsCurlyKey(fieldName: string): string {

        return "{{" + fieldName + "}}";
    }

    // This takes a string like "{{wbsItems.Division.code}} : {{wbsItems.Division.name}}" and replaces the keys with
    // values using valueGetter.getFieldValue().  Example: "3000 : Concrete"
    static resolveFieldNameCurlyKeys(valueRec: object, valueGetter: FieldValueGetter | undefined, input: string, dataTypeOutput: DataType, dataTypeMap?: { [fieldName: string]: DataType }): string | number | boolean {
        let output = "";
        let index = 0;
        const length = input.length;

        while (index < length) {
            const keywordStart = input.indexOf("{{", index);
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
                    const dataTypeValue = dataTypeMap[fieldName];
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
                value = FieldUtils.toLocaleNumberString(value);
            } else if (typeof value === "boolean" && dataTypeOutput === DataType.String) {
                value = value ?  FormatParse.getTrueText() : FormatParse.getFalseText();  
            }

            // tslint:disable-next-line: triple-equals
            if (value != undefined)
                output += value.toString();

            index = keywordEnd + 2;
        }

        if (dataTypeOutput === DataType.Number || dataTypeOutput === DataType.Boolean) {
            TwineException.logException("DataType.Number and DataType.Boolean not supported yet")
            //output = eval(output);
        }

        return output;
    }

    // This takes a string like "{{takeoffQuantity}} : {{takeoffUnit}}" and returns an array of the keys, i.e.  [ "takeoffQuantity", "takeoffUnit"]
    static getCurlyKeyFieldNames(input: string): string[] {
        const fieldNames: string[] = [];
        let index = 0;
        const length = input.length;

        while (index < length) {
            const keywordStart = input.indexOf("{{", index);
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

    static resolveFieldInfoValueToTextMap(fieldInfo: FieldInfo, value: string | number | boolean | object): string {
        let text = "";
        if (fieldInfo.valueToTextMap) {
            const entry = fieldInfo.valueToTextMap.firstOrDefault(kvp => kvp.value === value);
            if (entry)
                text = entry.text;
            else if (fieldInfo.dataType === DataType.String || fieldInfo.dataType === DataType.Number || fieldInfo.dataType === DataType.Object) {
                // if there is a boolean true and or false value, use that to apply an icon when the string value or numeric value is nonempty or empty
                const entryTrue = fieldInfo.valueToTextMap.firstOrDefault(kvp => kvp.value === true);
                const entryFalse = fieldInfo.valueToTextMap.firstOrDefault(kvp => kvp.value === false);
                if (entryTrue && value)
                    text = entryTrue.text;
                else if (entryFalse && !value)
                    text = entryFalse.text;
            }
        }
        return text;
    }

    static getFieldDisplayName(fields: FieldInfoBase[], fieldName: string): string {
        let displayName = fieldName; // fallback position is to just use the field name, not ideal but better than blank
        if (fields) {
            const fieldInfo = fields.find((f) => f.fieldName === fieldName);
            if (fieldInfo)
                displayName = fieldInfo.fieldDisplayName;
        }

        return displayName;
    }


    public static compareFields(entity1: object, entity2: object, sortInfo: SortCompare[], fieldGetter?: (rec: object, fieldName: string) => any, orderOverride?: (rec: object, fieldName: string, dataType: DataType, value: any) => number): number {
        let cmp = 0;
        let ix;
        const numberOfFields = sortInfo.length;

        if (entity2 === undefined)
            return 1;

        if (! fieldGetter)
            fieldGetter = FieldPath.getValueFromPropertyPath;

        for (ix = 0; ix < numberOfFields && cmp === 0; ix++) {
            const fieldName = sortInfo[ix].fieldName;
            const descending = sortInfo[ix].descending;
            const dataType = sortInfo[ix].dataType;
            const nonSmartNumber = sortInfo[ix].compareMode === SortCompareMode.NonSmartNumber;
            const nonLocale = sortInfo[ix].compareMode === SortCompareMode.NonLocale;
            let value1 = fieldGetter(entity1, fieldName);
            let value2 = fieldGetter(entity2, fieldName);

            if (value1 === value2)
                continue;

            if (orderOverride) {
                cmp = orderOverride(entity1, fieldName, dataType, value1);
                if (cmp) {
                    // if (descending)
                    //     cmp = -cmp;
                    break;
                }
                cmp = -orderOverride(entity2, fieldName, dataType, value2);
                if (cmp) {
                    // if (descending)
                    //     cmp = -cmp;
                    break;
                }
            }

            let typeofValue1 = typeof value1;
            let typeofValue2 = typeof value2;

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

            // in case you have a string (ISO date string) and a Date, make both a string
            if (value1 instanceof Date &&
                typeofValue2 === "string") {
                value1 = value1.toISOString();
                typeofValue1 = "string";
            }
            if (value2 instanceof Date &&
                typeofValue1 === "string") {
                value2 = value2.toISOString();
                typeofValue2 = "string";
            }


            // handle strings
            if (typeofValue1 === "string" &&
                typeofValue2 === "string") {
                const string1 = value1 as string;
                const string2 = value2 as string;
                if (string1 === "" && string2 !== "") {
                    cmp = -1;
                } else if (string1 !== "" && string2 === "") {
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

                // if (number1 == 0 && number2 != 0) {
                //     cmp = -1;
                // } else if (number1 != 0 && number2 == 0) {
                //     cmp = 1;
                // } else {
                    if (number1 < number2)
                        cmp = -1;
                    else if (number1 > number2)
                        cmp = 1;
//                }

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
    public static compareValues(value1: string | number | boolean | Date, value2:  string | number | boolean | Date, dataType: DataType = DataType.String, descending?: boolean, compareMode?: SortCompareMode): number {
        let cmp = 0;
        const sort: SortCompare = { fieldName: "value", descending: descending === undefined ? false: descending, dataType: dataType, compareMode: compareMode === undefined ? SortCompareMode.Normal: compareMode };

        cmp = FieldUtils.compareFields({ value: value1 }, { value: value2 }, [sort]);
        return cmp;
    }

    public static compareStrings(string1: string, string2: string, smartNumber = true, baseSensitivity = false): number {
        if (smartNumber) {
            if (baseSensitivity)
                return FieldUtils._comparisonCollatorBaseSmartNumber.compare(string1, string2);
            else
                return FieldUtils._comparisonCollatorSmartNumber.compare(string1, string2);
         } else {
            if (baseSensitivity)
                return FieldUtils._comparisonCollatorBase.compare(string1, string2);
            else
                return FieldUtils._comparisonCollator.compare(string1, string2);
         }
    }

    static compareCodeAndName(a: {code: string, name: string}, b: {code: string, name: string}): number {
        let cmp = FieldUtils.compareStrings(a.code, b.code);
    
        if (cmp === 0) 
          cmp = FieldUtils.compareStrings(a.name, b.name);
    
        return cmp;
    }

    static slashPathToDottedPath(path: string): string {
        if (path.startsWith("/"))
            path = path.substr(1);

        path = path.replace("/", ".");

        return path;
    }

    static applyJsonPatch(dataItem: object, patchItem: { op: string, path: string, value?: any, from?: string}) {
        const fieldName = FieldUtils.slashPathToDottedPath(patchItem.path ?? "");
        const op = patchItem.op;

        if (op === "replace" || op === "add") {
            const value = patchItem.value;
            FieldPath.setValueFromPropertyPath(dataItem, fieldName, value);
        } else if (op === "remove") {
            FieldPath.setValueFromPropertyPath(dataItem, fieldName, undefined);
        } else if (op === "move") {
            const fieldNameFrom = FieldUtils.slashPathToDottedPath(patchItem.from);

            const value = FieldPath.getValueFromPropertyPath(dataItem, fieldNameFrom);
            FieldPath.setValueFromPropertyPath(dataItem, fieldName, value as any);
            FieldPath.setValueFromPropertyPath(dataItem, fieldNameFrom, undefined);
        }
    }

    // Our two part names like "Uniformat: Uniformat 3" or "My Example Wbs: Level 2" are annoying when you want something compact.
    // So this converts things like that to "Uniformat 3" or "My Example Wbs 2".  If the user enters level name like "Minor Section", 
    // that will be preserved.  We only shorten names that follow a particular pattern - "Level <n>" or "<HierarchyName> <n>" 
    static shortenWbsFieldDisplayName(fieldDisplayName: string, levelText?: string): string {
      let index = fieldDisplayName.indexOf(":");
      if (index > 0) {
        let prefix = fieldDisplayName.substring(0, index).trim();
        let remainder = fieldDisplayName.substring(index+1).trim();
        if (remainder.indexOf(prefix) === 0)
            fieldDisplayName = remainder.trim();
        else if (levelText && remainder.indexOf(levelText) === 0)
            fieldDisplayName = prefix.trim() + " " + remainder.replace(levelText, "").trim();
      }
      
      return fieldDisplayName;
    }

    static getCopyOfName(existingName: string, existingNames: string[], maxLength: number, copyOfTemplate: string, copyNOfTemplate: string, nameTag = "[[name]]", countTag = "[[count]]"): string {

      let newName = copyOfTemplate.replace(nameTag, existingName);
  
      if (maxLength && newName.length > maxLength)
        newName = newName.substring(0, maxLength);
  
      if (existingNames.indexOf(newName) < 0)
        return newName;
  
      let count = 2;
      while (true) {
        newName = copyNOfTemplate.replace(nameTag, existingName);
        newName = newName.replace(countTag, count.toString());
  
        if (maxLength && newName.length > maxLength)
          newName = newName.substring(0, maxLength);
  
        if (existingNames.indexOf(newName) < 0)
          break;
  
        // We are very likely to find an unused sequential name quickly, but we put an arbitrary limit of 99 with a fallback unique name (but ugly)
        if (count > 99) {
          newName = "_" + FieldUtils.createGuidString();
          break;
        }
  
        ++count;
      }
  
       return newName;
    }

    static getLengthText(length: number) {
      let text = "A";
      for (let index = 0; index < length; ++index)
        text += "0" + (index % 10).toString();
      return text;
    }
}

// reconsider where this should live
export class QuantityAndUnit {
  constructor(public quantity: number, public unitCode: string) {
  }
}

// reconsider where this should live
export interface NameAndId {
  id: string;
  name: string;
}


// reconsider where this should live
export class FieldChange {
  constructor(public fieldName: string, public fromValue: any, public toValue: any) {
  }
  // For Change Management only
  fieldDisplayName: string;
  dataType: DataType;
  formatString: string;
  valueToTextMap: ValueToText[];
}
