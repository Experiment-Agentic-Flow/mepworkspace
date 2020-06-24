import { DataType } from './DataType';

export enum DataEntryMode {
    None = 0,
    TextInput = 1,
    AutoComplete = 2,
    ComboBox = 3,
    CheckboxComboBox = 4,
    UnitComboBox = 5,
    WbsItemComboBox = 6
}

// minimum info on a field
export interface FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
}

// FieldInfo is like WinEst FieldInfo + SpreadCol

export class FieldInfo implements FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    align: string;
    width: number;
    format: string;
    /*wordWrap: boolean; // for strings */  //this is incredibly expensive for a grid to do whe the number of rows gets large.  Removing for now.  
    minLengthOrValue: number | undefined; // for string field length or number field value
    maxLengthOrValue: number | undefined; // for string field length or number field value
    readOnly: boolean;
    nonEditable: boolean;
    dataEntryMode: DataEntryMode; // this is an optional preferred way for the user to interact with this field
  
    // this is an optional way to display icons instead of values.  For example, you might have a boolean Status value that you want to display on the grid
    // as blank if false, and a warning triangle if true.  
    //iconValueMap [{ value: true, "warning_icon" }];
    // Another example: you have a string field that can be "left", "center" or "right" and you want to show little images for each
    // iconValueMap [{ value: "left", "left_icon" }, { value: "right", "right_icon" }, { value: "center", "center_icon" }, ];
    iconValueMap: [{ value: string | number | boolean, iconName: string }]; 

    constructor(fieldName: string, fieldDisplayName: string, dataType: DataType, align?: string, width?: number, format?: string, readOnly: boolean = false) {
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

        if (align == undefined)
            align = (dataType == DataType.Number) ? "right" : "left";
        
        if (width == undefined)
            width = (dataType == DataType.Number) ? 100 : 200;

        if (format == undefined)
            format = (dataType == DataType.Number) ? "N" : "";

        this.align = align;
        this.width = width;
        this.format = format;
        this.readOnly = readOnly;
        this.nonEditable = false;
        //this.locked = false;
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





