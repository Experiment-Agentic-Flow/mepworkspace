import { DataType } from '@mescius/wijmo';

export enum DataEntryMode {
    None = 0,
    TextInput = 1,
    AutoComplete = 2,
    ComboBox = 3,
    CheckboxComboBox = 4,
    UnitComboBox = 5,
    // It's estimate specific, needs revisit when refactoring spreadsheet component for CL
    WbsItemComboBox = 6,
    CustomCheckBox = 7,
    Button = 8
}

// minimum info on a field
export interface FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
}

export class ValueToText {
  constructor(public value: string | number | boolean, public text: string, public translationKey?: string) {
  }

  static lookupValueText(entries: ValueToText[], value: string | number | boolean): string {
    const match = entries.find(entry => entry.value == value);

    if (match)
        return match.text;

    const missing = entries.find(entry => entry.value == undefined);

    return missing ? missing.text : undefined;
  }
}

// catch some parameter type errors
export type AlignText = "" | "left" | "center" | "right";

// FieldInfo is like WinEst FieldInfo + SpreadCol

export class FieldInfo implements FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    align: AlignText;
    width: number;
    format: string;
    /*wordWrap: boolean; // for strings */  //this is incredibly expensive for a grid to do whe the number of rows gets large.  Removing for now.
    minLengthOrValue: number | undefined; // for string field length or number field value
    maxLengthOrValue: number | undefined; // for string field length or number field value
    readOnly: boolean;
    nonEditable: boolean;
    dataEntryMode: DataEntryMode; // this is an optional preferred way for the user to interact with this field
    displayAsIcon: boolean;
    // this is an optional way to map a set of values to a text value.  This can be used to conver an enum (or number) to an equivalent (translated) text value
    // or to lookup an icon name based on a value.  For example, you might have a boolean Status value that you want to display on the grid
    // as blank if false, and a warning triangle if true.
    // valueToTextMap = [{ value: true, "warning_icon" }];
    // Or you have an enum with values like LessThan, GreaterThan, EqualTo and you want to display
    // "Greater than", "Less than, "Equal to" or more likely translated localized text.
    // valueToTextMap = [{ value: Compare.LessThan, "Less than",  value: Compare.GreaterThan, "Greater than",  value: Compare.EqualTo, "Equal to",  }];
    // Another example: you have a string field that can be "left", "center" or "right" and you want to show little images for each
    // valueToTextMap = [{ value: "left", "left_icon" }, { value: "right", "right_icon" }, { value: "center", "middle_icon" }, ];
    valueToTextMap: ValueToText[];

    constructor(fieldName: string, fieldDisplayName: string, dataType: DataType, align?: AlignText, width?: number, format?: string, readOnly: boolean = false) {
        this.fieldName = fieldName;
        this.fieldDisplayName = fieldDisplayName;
        this.dataType = dataType;
        // if (typeof align == "string") {
        //     this.align = align;
        // } else {
        //     this.align = "center";
        //     if (align !== 0)
        //         this.align = align < 0 ? "left" : "right";
        // }

        if (align === undefined)
            align = (dataType === DataType.Number) ? "right" : "left";

        if (width === undefined)
            width = (dataType === DataType.Number) ? 100 : 200;

        if (format === undefined)
            format = (dataType === DataType.Number) ? "N" : "";

        this.align = align;
        this.width = width;
        this.format = format;
        this.readOnly = readOnly;
        this.nonEditable = false;
        //this.locked = false;
    }

    static clone(fieldInfo: FieldInfo) {
        const cloned = new FieldInfo(fieldInfo.fieldName, fieldInfo.fieldDisplayName, fieldInfo.dataType);
        Object.assign(cloned, fieldInfo);
        if (fieldInfo.valueToTextMap)
            cloned.valueToTextMap = fieldInfo.valueToTextMap.map(elem => new ValueToText(elem.value, elem.text, elem.translationKey));

        return cloned;
    }
}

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

export interface ItemField {
    id: string;
    fieldName: string;
}

export interface ItemFieldWithType extends ItemField {
    recTypeId: string;
}





