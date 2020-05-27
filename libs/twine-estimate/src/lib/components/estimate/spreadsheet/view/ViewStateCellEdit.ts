import { ViewInfo } from "./ViewInfo";
import { ColumnInfo } from "../field/ColumnInfo";
import { ViewRow } from "./ViewRow"
import { ViewRec } from "./ViewRec"
import { ViewTable } from "./ViewTable";
import { DataType } from "../field/DataType";
import { LocaleFormats } from "../util/Region";
import { FieldFormat, FieldFormatMode, FieldFormatShow } from "../util/FieldFormat";
import { Undefined } from "../util/undefined";
import { DataEntryMode } from "../field/FieldInfo";

// avoid circular reference by providing just what we need from the real ViewState
interface ViewState {
    getViewInfo: () => ViewInfo;
    applyUserChange: (recTypeId: string, viewRec: ViewRec, fieldName: string, editValue: any, method: string) => boolean;
    fieldChangeAllowed: (viewRec: ViewRec, fieldName: string) => boolean;
    getFieldValue: (viewRec: ViewRec, fieldName: string) => any;
    viewTable: ViewTable;
}


// this manages column state in response to user interactions.  So any commands that operate on rows should go through this
export class ViewStateCellEdit {
    constructor(private viewState: ViewState) {

    }

    get viewInfo(): ViewInfo { return this.viewState.getViewInfo(); }
    
    get columns(): ColumnInfo[] { return this.viewInfo ? this.viewInfo.columns : []; }
    
    // ========================================================
    //
    //  managing cell edits
    //

    // take the text a user entered and converts it to the data value it should be using the columns format 
    gridEditTextToFieldValue(column: ColumnInfo, valueText: string): any {

        if (column == undefined) {
            //OTM Logger.assert(false, "null column");
            return undefined;
        }

        const dataType = column.dataType;
        const fieldName = column.fieldName;

        let value: any = undefined;

        switch (dataType) {
            case DataType.Number:
                value = 0;
                if (valueText) {
                    value = LocaleFormats.parseFloatFromFormat(valueText, column.format);
                    if (isNaN(value))
                        value = undefined;
                }
                break;

            case DataType.Boolean:
                value = !(!valueText || valueText === " " || valueText.toLowerCase() === "false");
                break;

            case DataType.String:
                value = !valueText ? "" : valueText;
                // TODO: decide if this is the best wat to handle this.
                if (column.maxLengthOrValue != undefined && value.length > column.maxLengthOrValue) {
                    value = value.substr(0, column.maxLengthOrValue);
                }
                break;
            

            case DataType.Date:
                value = Date.parse(valueText);//LocaleFormats.parseDate(valueText, column.format);
                break;

            default:
                //OTM Logger.assert(false, "bad dataType");
                break;
        }

        return value;
    }



    public cellEditEnded(stringValue: string, viewRec: ViewRec, column: ColumnInfo): boolean {

        if (viewRec == undefined)
            return false;

        if (column == undefined)
            return false;

        const editValue = this.gridEditTextToFieldValue(column, stringValue);
        if (editValue == undefined)
            return false;

        const method = "CellEdit";//// TODO: need standard way to name change methods
        const recTypeId = this.viewState.viewTable.viewRecTypeId; // TODO, make this better
        return this.viewState.applyUserChange(recTypeId, viewRec, column.fieldName, editValue, method);
    }

    // A return value of true means the grid should remain in edit mode - for example, user may have entered data 
    // that is mal-formed
    //
    public cellEditEnding(editorValue: any, viewRec: ViewRec, column: ColumnInfo): boolean {
        //const oldVal = flexGrid.getCellData(rowIndex, colIndex, false);
        let cancelEdit = true;

        if (viewRec == undefined)
            return cancelEdit;


        if (column == undefined)
            return cancelEdit;

        const editValue = this.gridEditTextToFieldValue(column, editorValue);
        if (editValue == undefined)
            return cancelEdit;

        return false;
    }

    // A return value of true means the grid should be stopped from entering into edit mode - for example, the cell is readOnly or locked or has no
    // meaningful value that can be typed in
    // 
    cellBeginningEdit(viewRec: ViewRec, column: ColumnInfo, element?: HTMLInputElement): boolean {
        if (viewRec == undefined)
            return true;

        if (column == undefined)
            return true;

        if (column.readOnly || column.locked || column.nonEditable || column.dataEntryMode != DataEntryMode.TextInput)
            return true;
        
        // if (element) {
        
        // }

        return ! this.viewState.fieldChangeAllowed(viewRec, column.fieldName);
    }

    // Get the text to display in an editable cell on the grid.  
    // The grid could be displaying "$(12.34)" and we want the editing cell 
    // to show "-12.34".  Or "2.000" should show "2".  Excel does this, as does WinEst
    // getGridEditText(row: ViewRow, column: Column): string {
    public getGridEditText(viewRec: ViewRec, column: ColumnInfo, blankIfDefault = false): string {

        if (column == undefined)
            return "";

        if (viewRec == undefined)
            return "";

        let cellText: string | undefined = undefined;
        const dataType = column.dataType;
        const fieldName = column.fieldName;
        let value = this.viewState.getFieldValue(viewRec, fieldName);
        let format = column.format;

        switch (dataType) {
            case DataType.Number:
                const fieldFormat = new FieldFormat(format);

                value = Undefined.toValue(value, 0);
                if (blankIfDefault && value == 0)
                    cellText = "";
                else {
                    // transform the columns format string to one appropriate for editing text
                    fieldFormat.fieldFormatMode = FieldFormatMode.NumberVariableDecimal;
                    fieldFormat.numberOfDecimals = 8; // TODO decide if 8 is enough :)
                    fieldFormat.showSeparators = FieldFormatShow.Hide;
                    fieldFormat.showZeros = FieldFormatShow.Show;
                    fieldFormat.zeroOverrideText = null;
                    format = fieldFormat.toFormatString();

                    cellText = LocaleFormats.getFormattedNumberText(value, format, viewRec);
                }
                break;

            case DataType.Boolean:
                value = Object.defaultIfUndefined<boolean>(value, false);
                if (blankIfDefault && value == false)
                    cellText = "";
                else
                    cellText = value ? "true" : "false"; // TODO add support for boolean formats?
                break;

            case DataType.String:
                value = Object.defaultIfUndefined<string>(value, "");
                cellText = value;
                break;

            case DataType.Date:
                //let isUndefinedOrNull = (value === null || typeof value === "undefined");
                let emptyDate = new Date(0);
                let date: Date;

                if (value instanceof Date)
                    date = value as Date;
                else
                    date = emptyDate;

                if (blankIfDefault && date.toString() == emptyDate.toString())
                    cellText = "";
                else {
                    format = "";//TODO
                    cellText = date.toISOString();//LocaleFormats.getFormattedDateText(date, format);
                }
                break;

            default:
                //Logger.assert(false, "bad dataType");
                break;
        }

        return Object.defaultIfUndefined<string>(cellText, "");
    }


}