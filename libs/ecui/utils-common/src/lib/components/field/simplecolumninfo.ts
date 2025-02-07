import { ColumnInfo } from './columninfo'
import { DataEntryMode, AlignText } from './fieldinfo'
import { DataType } from './datatype';

export class SimpleColumnInfo implements ColumnInfo {
    fieldName: string;
    fieldDisplayName: string; // could always look this up, but makes sense to do that one and store
    label = "";
    dataType: DataType;
    align: AlignText = "left";
    width: number;
    format = "";
    minLengthOrValue: number | undefined; // for string field length or number field value
    maxLengthOrValue: number | undefined; // for string field length or number field value
    readOnly: boolean;
    nonEditable: boolean; // is this column typeable into, based on the data
    hidden: boolean;
    visible: boolean;
    dataEntryMode: DataEntryMode;
    displayAsIcon: boolean;
    valueToTextMap: [{ value: string | number | boolean, text: string }]; // see FieldInfo class for meore detail
    locked: boolean; // has the user locked out editing, even though the data type allows it.  This a so a particulatr view can be made that certain columns that are normally editble be not editable
    placeholder?: string;
    
    constructor(
        fieldName: string,
        fieldDisplayName: string,
        dataType: DataType,
        width: any = 60,
        align: AlignText = "left",
        format?: string,
        readOnly: boolean = false) {
        this.label = fieldDisplayName; //initially
        this.dataType = dataType;
        this.fieldDisplayName = fieldDisplayName;
        this.fieldName = fieldName;
        this.width = width;
        this.align = align ? align : (dataType == DataType.Number ? "right" : "left");
        this.readOnly = readOnly;
        this.format = format ? format : (dataType == DataType.Number ? "V8:Z+" : "");
        this.hidden = false;
        this.nonEditable = false;
        this.locked = false;
        this.visible = true;
        this.dataEntryMode = DataEntryMode.TextInput;
    }
}


