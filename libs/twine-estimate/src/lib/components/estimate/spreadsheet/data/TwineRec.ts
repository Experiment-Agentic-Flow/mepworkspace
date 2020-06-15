import { FieldInfo } from '../field/FieldInfo'
import { SortInfo, SortCompare, SortCompareMode } from '../field/SortInfo'
import { FieldUtils } from '../field/FieldUtils'
//OTM import { Logger } from 'common/logging/Logger'
import { Estimate } from './Estimate'
import { FieldPath } from '../field/FieldPath';
import { ViewRec, ViewGroupRec, ViewRecGroupType } from '../view/ViewRec'
import { ViewSortInfo } from '../view/ViewInfo'

import { LocaleFormats } from '../util/Region'
import { DataType } from '../field/DataType';
import { ViewRow } from '../view/ViewRow'
import { TwineException } from '../services/TwineException'
//import SmartNumber = SortCompareMode.SmartNumber;

export abstract class TwineRec implements ViewRec {
    // primary key for all entities
    id: string;

    // This is the "natural" order of the records.  It should be unique and preferably sequential (i.e 3,4,5,6,7) but gaps are fine (e.g. 3,4,7,9,10).
    // For EstimateItems, this is like the WinEst "TakeoffIndex".
    // For WbsItems, it would be the order the user prefers to see them listed if they are not sorting by code or name.
    // This is used as the final sort of items, after all the requested sorts have been applied.  So it is the tiebreaker, 
    // and makes all sorting "stable" (which basically means consistent - adding another item would not cause two adjacent items to
    // switch places as a result of the way the sorting algorithm worked)
    order: number;

    typeId: string;

    isDeleted: boolean;

    // required for grouped tables
    //level: number;
    //sorts: ViewSortInfo[];
    //groupType: ViewRecGroupType;

    constructor(typeId: string, id: string) {
        this.id = id == undefined ? "" : id;

        this.typeId = typeId;
        //this.groupType = ViewRecGroupType.None;
        this.order = 0;
        this.isDeleted = false;
        //this.level = 0;
    }

    //static promoteJSONRec(record: object, estimate: Estimate | undefined): TwineRec {
    // static promoteJSONRec(record: object, estimate: Estimate | string | undefined): TwineRec {
    //     let twineRec = record as TwineRec;
    //     TwineException.logException("Should not be called on the base class - a type is missing this method, type id:" + twineRec.typeId);
    //     return record as TwineRec;
    // }

    // The default record has all basic fields (number, boolean, string, Date) assigned with a default value.
    // The main point of this is so that we can enumerate the basic fields of a record.
    // This is easy to do in C# since the fields are queryable properties of the class, but not so in Typescript/Javascript.
    // So defaultObjectKeys() uses the defaultRecord to get a list of field names.
    static defaultRecord(): TwineRec {
        let defaultRec = {} as TwineRec;

        // [ED = 041118] Why setPrototypeOf instead of just new?
        // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/setPrototypeOf
        // [DVR] because we don't want to new up the item, we just want a bare object with just the default fields set to the default value 
        Object.setPrototypeOf(defaultRec, TwineRec.prototype);

        defaultRec.id = "";
        defaultRec.isDeleted = false;

        return defaultRec;
    }

    defaultObjectKeys(): string[] {
        return Object.keys(TwineRec.defaultRecord());
    }

    // this returns an entity with only the basic properties as specified by the defaultRecord,
    // which means no getter/setter fields, no privates, just the main fields that are strings, 
    // numbers, booleans.  This is to prevent problems with loops when calling JSON.stringify()  
    // jsonAble(): TwineRec {
    //     return TwineRec.cloneFromDefaultKeys(this);
    // }

    static cloneFromDefaultKeys(twineRec: TwineRec): TwineRec {
        let keysDefault = twineRec.defaultObjectKeys();
        let keysThis = Object.keys(twineRec);
        let clone = {} as TwineRec;

        keysThis.forEach(key => {
            if (keysDefault.indexOf(key) >= 0)
                clone[key] = twineRec[key];
        });

        return clone;
    }

    // copy from the "valuesFrom" object any field that is a legit field on "this"
    copyFrom(valuesFrom: {}): void {
        this.defaultObjectKeys().forEach(field => {
            let value = valuesFrom[field];
            if (value !== undefined)
                this[field] = value;
        });
    }

    // public idChanged(idOriginal: string, idNew: string) {
    //     this.id = idNew;
    // }

    // Does this record satisfy the rules that would allow it to be created in the DB?  If not,
    // then this record will go in a "pending" list and will get created when it is no longer incomplete
    // public get isIncomplete(): boolean {
    //     return false;
    // }

    // // This can be called before a record field is changed by the user to make sure that the change does not cause a
    // // the records unique key fields(s) to be identical to another record, in which case the change can be rejected.
    // public uniqueCollisionOnFieldChange(fieldName: string, value: any, allRec?: object[]): boolean {
    //     return false;
    // }

    // public getDefaultDescriptionOrName(): { fieldName: string, value: string } | undefined {
    //     return undefined;
    // }

    public resolveToUpdateableEntityAndField(entity: EstimatingEntity, fieldName: string): { entity: EstimatingEntity, fieldName: string } | undefined {
        return { entity: entity, fieldName: fieldName };
    }

    /*
    // Note: the dictionary may have PascalCase keys, so we do a camelCase conversion
    copyFromServerDictionary(copyFrom: object, fieldNamesOpt: string[] | null = null): void {
        let keysDefault = this.defaultObjectKeys();
        let keysFrom = Object.keys(copyFrom);

        for (let key of keysFrom) {
            let valueSrc = copyFrom[key];
            let keyDst = TwineRec.firstCharToLowerCase(key);

            if (fieldNamesOpt != null && fieldNamesOpt.indexOf(key) < 0)
                continue;

            let typeofProp = typeof (valueSrc);
            if (typeofProp === "number" || typeofProp === "boolean" || typeofProp === "string") {

                if (keysDefault.indexOf(key) >= 0)
                    this[keyDst] = valueSrc;
            }
        };
    }

    */

    // This produces an object that will be sent to the server, it should
    // only contain primitive types that exist on the record
    // createDictionaryForServer(fieldNamesOpt: string[] | null = null): object {
    //     let keysDefault = this.defaultObjectKeys();
    //     const dictionary = {};

    //     for (let key of keysDefault) {
    //         if (fieldNamesOpt != null && fieldNamesOpt.indexOf(key) < 0)
    //             continue;

    //         // don't include the id, we do not want to send it as part of this dictionary
    //         if (key == FieldPath.nameof<EstimatingEntity>("id"))
    //             continue;

    //         // nor this - should not be in defaultObjectKeys(), but in case it is skip it
    //         if (key == FieldPath.nameof<EstimatingEntity>("typeId"))
    //             continue;

    //         let valueSrc = this[key];

    //         let typeofProp = typeof (valueSrc);
    //         if (typeofProp === "number" || typeofProp === "boolean" || typeofProp === "string" || valueSrc instanceof Date) {
    //             dictionary[key] = valueSrc;
    //         }
    //     }

    //     return dictionary;
    // }

    // to satisfy the ViewRec
    //getRecType(): string {
    //    return this.typeId;
    //}

    // to satisfy the ViewRec
    //setRecType(recTypeId: string): void {
    //    this.typeId = recTypeId;
    //}

    get orderFieldName(): string | undefined {
        return undefined;
    }

    get totalingFields(): string[] {
        return [];
    }

    isUnassignedField(fieldName: string): boolean {
        return false;
    }

    rowCreated(row: ViewRow): void {
        //console.log("row created");
    }

    getChildItems(): ViewRec[] {
        return [];
    }

    get hasChildItems(): boolean {
        return false;
    }

    // When we have an undefined in a DataType.Number column on a normal data row, we want to use 0 instead.
    // Similar with boolean column, use false instead of undefined.  This allows us to 
    // avoid having to store (and transmit) all the zero values that can exist in a typical item.
    // However, if the row is a heading/totals row we may want to display as blank because
    // we have made the effort elsewhere to not define fields that don't have meaning
    // in heading/total rows.
    // When we have an undefined in a DataType.String column, display that as empty string
    displayUndefinedOrNullAs(fieldName: string, dataType: DataType, isNull: boolean): any {
        let result: any = "";

        if (dataType === DataType.Number) {
            result = 0;
        } else if (dataType === DataType.Boolean) {
            result = false;
        }

        return result;
    }

    // formatDataForDisplay (value: any, fieldName: string, dataType: DataType, format: string): string {
    //     let result: string;

    //     if (dataType === DataType.Number) {
    //         result = LocaleFormats.getFormattedNumberText(value, format, this);
    //     } else if (dataType === DataType.String) {
    //         result = value;
    //     } else if (dataType === DataType.Boolean) {
    //         result = LocaleFormats.getFormattedBooleanText(value, format);
    //     } else if (dataType === DataType.Date) { //TODO: Dates are weird....
    //         result = LocaleFormats.getFormattedDateText(value, format);
    //     } else
    //         result = value.toString();

    //     return result;
    // }

    // isFieldIncomplete(fieldName: string): boolean {
    //     return false;
    // }

    // getCellBackgroundColorOverride(colorOrig: string | undefined, fieldName: string): string | undefined {
    //     // // TODO; this is just one idea for how to show this to the user.
    //     // if (this.isFieldIncomplete(fieldName)) {
    //     //     return "#FFE4E1"; // get this color from css if we decide to do this
    //     // }

    //     return undefined;
    // }

    // getCellTextColorOverride(colorOrig: string | undefined, fieldName: string): string | undefined {
    //     return undefined;
    // }

    public copyFieldValue(entityFrom: TwineRec, fieldName: string): any {

        const value = FieldPath.getValueFromPropertyPath(entityFrom, fieldName);
        if (typeof value == "undefined")
            return value;

        return FieldPath.setValueFromPropertyPath(this, fieldName, value);
    }

    public setFieldValue(fieldName: string, value: any): any {
        return FieldPath.setValueFromPropertyPath(this, fieldName, value);
    }

    public getFieldValue(fieldName: string): any {
        return FieldPath.getValueFromPropertyPath(this, fieldName);
    }

    // public compareFields(entityTo: TwineRec, sortInfo: SortCompare[], isUnassignedField?: (rec: TwineRec, fieldName: string) => number): number {
    //     let entity1 = this;
    //     let entity2 = entityTo;

    //     let cmp = 0;
    //     let ix;
    //     const numberOfFields = sortInfo.length;

    //     if (entityTo == undefined)
    //         return 1;

    //     for (ix = 0; ix < numberOfFields; ix++) {
    //         const fieldName = sortInfo[ix].fieldName;
    //         const descending = sortInfo[ix].descending;
    //         const smartNumber = sortInfo[ix].compareMode == SortCompareMode.SmartNumber;
    //         const value1 = entity1.getFieldValue(fieldName);
    //         const value2 = entityTo.getFieldValue(fieldName);

    //         if (value1 === value2)
    //             continue;

    //         const typeofValue1 = typeof value1;
    //         const typeofValue2 = typeof value2;

    //         if (typeofValue1 === "undefined" && typeofValue2 === "undefined")
    //             continue;

    //         if (typeofValue1 === "undefined") {
    //             cmp = (isUnassignedField && isUnassignedField(entity1, fieldName)) ? 1 : -1;
    //             if (descending)
    //                 cmp = -cmp;
    //             break;
    //         }

    //         if (typeofValue2 === "undefined") {
    //             cmp = (isUnassignedField && isUnassignedField(entity2, fieldName)) ? -1 : 1;
    //             if (descending)
    //                 cmp = -cmp;

    //             break;
    //         }

    //         if (typeofValue1 === "string" &&
    //             typeofValue2 === "string") {
    //             const string1 = value1 as string;
    //             const string2 = value2 as string;
    //             if (string1 == "" && string2 != "" && isUnassignedField && isUnassignedField(entity1, fieldName))
    //                 cmp = -1;
    //             else if (string1 != "" && string2 == "" && isUnassignedField && isUnassignedField(entity2, fieldName))
    //                 cmp = 1;
    //             else if (smartNumber)
    //                 cmp = string1.compareAlphaNumeric(string2);
    //             else
    //                 cmp = string1.localeCompare(string2);

    //             if (cmp === 0)
    //                 continue;

    //             if (descending)
    //                 cmp = -cmp;

    //             break;
    //             }

    //         let number1 = 0;
    //         let number2 = 0;
    //         let numberCompare = false;

    //         if (typeofValue1 === "number" &&
    //             typeofValue2 === "number") {
    //             number1 = value1 as number;
    //             number2 = value2 as number;
    //             numberCompare = true;
    //         }

    //         if (typeofValue1 === "boolean" &&
    //             typeofValue2 === "boolean") {
    //             // we can use the same logic as 'number', using 0 for false and 1 for true
    //             number1 = value1 ? 1 : 0;
    //             number2 = value2 ? 1 : 0;
    //             numberCompare = true;
    //         }

    //         if (value1 instanceof Date &&
    //             value2 instanceof Date) {
    //             // we can use the same logic as 'number', using Date's valueOf() which returns milliseconds before or after 01-Jan-1970,
    //             number1 = value1.valueOf();
    //             number2 = value2.valueOf();
    //             numberCompare = true;
    //         }


    //         if (numberCompare) {

    //             if (number1 == 0 && number2 != 0 && isUnassignedField && isUnassignedField(entity1, fieldName))
    //                 cmp = -1;
    //             else if (number1 != 0 && number2 == 0 && isUnassignedField && isUnassignedField(entity2, fieldName))
    //                 cmp = 1;
    //             else
    //                 cmp = number1 - number2;

    //             if (cmp === 0)
    //                 continue;

    //                 if (descending)
    //                     cmp = -cmp;

    //                 break;
    //             }

    //         // catch anything missed by above
    //         if (value1 < value2) {
    //             cmp = descending ? 1 : -1;
    //             break;
    //         }

    //         // catch anything missed by above
    //         if (value1 > value2) {
    //             cmp = descending ? -1 : 1;
    //             break;
    //         }
    //     }

    //     return cmp;
    // }

    // clone(copyFrom: TwineRec): void {
    //     let keys = this.defaultObjectKeys();
    //     for (let propName of keys) {
    //         this.setFieldValue(propName, copyFrom.getFieldValue(propName));
    //     }
    // }

    public fieldChangeRequiresRecalc(fieldName: string): boolean {
        return true; 
    }

    public fieldChangeRequiresRetotal(fieldName: string): boolean {
        return true; 
    }

    public fieldChangeAllowed(fieldName: string): boolean {
        return true;
    }

    public recalcOnFieldChange(fieldNameChanged: string, oldValue: any, newValue: any): object {
        // nothing to do
        let breakpoint = 0;
        return {};
    }

    // this is to process user changes (edits, filldowns, pastes, etc)
    // return true if the change went through.  The change can return false if the new field value is same as 
    // the old field value, or if the change was reject due to breaking some sort of rules
    public userChangedField(fieldName: string, value: any): boolean {
        const oldValue = this.getFieldValue(fieldName);
        const newValue = value;
        const oldType = typeof oldValue;
        const newType = typeof newValue;

        // was there a change actually made?
        if (oldValue === newValue)
            return false;

        // user should not be able to do this
        if (newValue == undefined)
            return false;

        // was there a change actually made (if we treat undefined original value as default type value)?
        if (oldValue === undefined) {
            if (newValue === 0 || newValue === "" || newValue === false)
                return false;
        }

        // if (this.uniqueCollisionOnFieldChange(fieldName, value)) {
        //     this.reportFieldChangeUniquenessError(fieldName, value);
        //     return false;
        // }

        //OTM Logger.assert(oldType === newType, "Old and new have different types: " + oldType + ", " + newType);

        this.setFieldValue(fieldName, newValue);

        if (this.fieldChangeRequiresRecalc(fieldName)) {
            this.recalcOnFieldChange(fieldName, undefined, undefined);
        }

        return true;
    }
    
    get typeDisplayName(): string {
        return "base record";
    }

    // get serverRoute(): string  {
    //     TwineException.logException("Should not be called on the base class - a type is missing this method, type id:" + this.typeId);
    //     return "???";
    // }

    getUserFriendlyTypeName(): string {
        return this.typeDisplayName;
    }

    // TODO: move this to string extensions?
    static firstCharToUpperCase(text: string): string {
        // return copy of the string with the first character converted to upper case (if it is a letter)
        let firstChar = text.charAt(0);
        if (firstChar.toUpperCase() != firstChar.toLowerCase() && firstChar == firstChar.toLowerCase()) // its a lowercase letter
            text = firstChar.toUpperCase() + text.substr(1);

        return text;
    }

    // TODO: move this to string extensions?
    static firstCharToLowerCase(text: string): string {
        // return a copy of the string with the first character converted to lower case (if it is a letter)
        let firstChar = text.charAt(0);
        if (firstChar.toUpperCase() != firstChar.toLowerCase() && firstChar == firstChar.toUpperCase()) // its an uppercase letter
            text = firstChar.toLowerCase() + text.substr(1);

        return text;
    }

    getTypeFieldInfos(): FieldInfo[] {
        TwineException.logException("Should not be called on the base class - a type is missing this method, type number:" +  this.getUserFriendlyTypeName());
        return [];
    }

    // public getDispayFieldName(fieldName: string): string {

    //     let fieldInfos = this.getTypeFieldInfos();
    //     let fieldInfo = fieldInfos.firstOrDefault((fieldInfo) => fieldInfo.fieldName == fieldName);

    //     if (!fieldInfo) {
    //         TwineException.logException("Could not find fieldName: " + fieldName);
    //         return "???" // TODO: come up with something better
    //     }

    //     return fieldInfo.fieldDisplayName;
    // }

    // TODO: this is just temporary - should design a better way to notify users of problems
    // public reportFieldChangeUniquenessError(fieldName: string, value: any) {
    //     let recordTypeDisplayName = this.getUserFriendlyTypeName();
    //     let fieldDisplayName = this.getDispayFieldName(fieldName);
    //     setTimeout(() => {
    //         let message = `Cannot change the ${fieldDisplayName} to '${value}' because another ${recordTypeDisplayName} record is already using '${value}' as a its unique key value`; // TODO: nomenclature
    //         alert(message);
    //     }, 0);
    // }
}

export abstract class TwineGroupRec extends TwineRec implements ViewGroupRec {
    // required for grouped tables
    level: number;
    sorts: ViewSortInfo[];
    groupType: ViewRecGroupType;

    public fieldChangeAllowed(fieldName: string): boolean {
        let allowed = true;

        if (this.groupType !== ViewRecGroupType.None) {
            // basic rule - cannot edit grandtotal
            allowed = (this.groupType !== ViewRecGroupType.GrandTotal);
        }

        return allowed;
    }



    addSubtractCopyNumbers(fromRec: TwineRec, fieldNames: Array<string>, mode: number, createProps: boolean): void {

        for (let propName of fieldNames) {
            let fromValue = fromRec.getFieldValue(propName);
            let fromType = typeof fromValue;
            let isFromNumber = (fromType === "number");

            if (!isFromNumber && fromType === "undefined") {
                fromValue = 0;
                isFromNumber = true;
            }

            if (isFromNumber) {
                let toVal = this.getFieldValue(propName);

                if (typeof (toVal) !== "number") {
                    if (!createProps)
                        continue;

                    this.setFieldValue(propName, 0);
                    toVal = 0;
                }

                switch (mode) {
                    case 1:
                        toVal = toVal + fromValue;
                        break;
                    case -1:
                        toVal = toVal - fromValue;
                        break;
                    case 0:
                        toVal = fromValue;
                        break;
                }

                this.setFieldValue(propName, toVal);
            }
        }
    }

    // totalsComplete(): void {
    //     // nothing to do in the general case
    // }

    zeroOutTotals(): void {

        let fieldNames = this.totalingFields;

        for (let propName of fieldNames) {
            let value = this.getFieldValue(propName);

            if (typeof (value) == "number")
                this.setFieldValue(propName, 0);
        }
    }

    addToTotals(fromRec: TwineRec, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, 1, createProps);
    }

    subtractFromTotals(fromRec: TwineRec, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, -1, createProps);
    }

    copyTotals(fromRec: TwineRec, createProps: boolean): void {
        let fieldNames = this.totalingFields;
        this.addSubtractCopyNumbers(fromRec, fieldNames, 0, createProps);
    }

}

export class EstimatingEntity extends TwineRec {

    estimateId: string;

    // this should be initialized when the item is attached to an estimate
    estimate: Estimate | undefined;

    constructor(estimateOrEstimateId: string | Estimate, typeId: string, id: string) {
        super(typeId, id);

        let isString = typeof estimateOrEstimateId == "string";

        if (isString)
            this.estimateId = estimateOrEstimateId as string;
        else {
            this.estimate = estimateOrEstimateId as Estimate;
            if (this.estimate)
                this.estimateId = this.estimate.id;
        }
    }

    get isPending(): boolean {
        return this.id.length > 0 && this.id[0] == "@";
    }

}

export class EstimatingGroupEntity extends TwineGroupRec {
    estimateId: string;

    // this should be initialized when the item is attached to an estimate
    estimate: Estimate | undefined;

    constructor(estimateOrEstimateId: string | Estimate, typeId: string, id: string) {
        super(typeId, id);

        let isString = typeof estimateOrEstimateId == "string";

        if (isString)
            this.estimateId = estimateOrEstimateId as string;
        else {
            this.estimate = estimateOrEstimateId as Estimate;
            if (this.estimate)
                this.estimateId = this.estimate.id;
        }
    }
}
