import { CellRange, Column, FlexGrid, HeadersVisibility } from 'wijmo/wijmo.grid'
import { DataType} from 'wijmo/wijmo'
//import { Row } from 'wijmo/wijmo.grid'
import { Row } from '../view/ViewTable'
import { LocaleFormats } from '../data/Region'
import { ConditionCriteria, ColumnInfo, GroupMode, ViewColumn, ViewConditionInfo, ViewInfo, ViewSortInfo, GrandTotalRowInfo, GroupOverrideDescripOrName, GroupOverride} from './ViewInfo'
import { MockData } from '../mockData/MockData'
import { FieldInfo, FieldUtils, SortInfo } from '../data/FieldInfo'
import { EstimateItem } from '../data/EstimateItem'
import { TwineException } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException';

// View utility functions, just a place to hold some random bits for the moment

export class ViewUtils {

    static getItemTextClass(groupType: ViewRecGroupType, level: number) {

        // Create .twine-itemTextLevel# css classes in spreadsheet.css to support required levels.
        if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading || groupType === ViewRecGroupType.TailTotal) {
            return "twine-itemTextLevel" + level;
        }

        // No special class required.
        return "";
    }

    
    static setupGrid(flexGrid: FlexGrid) {
        if (flexGrid) {
            // Default column headers to 36px height.
            flexGrid.columnHeaders.rows.defaultSize = 36;
            // Default row headers to ? width.
            flexGrid.rowHeaders.columns.defaultSize = 50;

            flexGrid.showSelectedHeaders = HeadersVisibility.All;
        }
    }

    // TODO remove temp code reading mock data
    static getMockViewInfo(viewInfoName: string): ViewInfo {
        const viewInfo = ViewUtils.getTestViewInfo(MockData.getViewInfoData(viewInfoName));

        if (viewInfo.viewRecTypeId == EstimateItem.typeId) {
            if (!viewInfo.conditions)
                viewInfo.conditions = [];
            /*
            if (!viewInfo.conditions.firstOrDefault(c => c.fieldName == "parentItemId")) {
                const condition = new ViewConditionInfo(EstRecType.EstItem,
                    "parentItemId",
                    "Parent Id",
                    DataType.Number,
                    ConditionCriteria.EqualTo,
                    0);

                viewInfo.conditions.push(condition);
            }
            */
        }
        return viewInfo;
    }
    /*
    static getDataTypeFromString(typeName: string): DataType {
        let dataType = DataType.String;

        if (typeName === "number")
            dataType = DataType.Number;
        else if (typeName === "boolean")
            dataType = DataType.Boolean;
        else if (typeName === "date")
            dataType = DataType.Date;

        return dataType;
    }
    */
    static loadFlexGridColumn(col: Column, infoFrom: ColumnInfo | FieldInfo) {
        const nameof = <T>(name: keyof T) => name;
        col.binding = infoFrom.fieldName;
        col.header = infoFrom.fieldDisplayName;

        // TODO: handle the notion of % width columns etc.
        let width = parseFloat(infoFrom.width);
        if (isNaN(width))
            col.width = infoFrom.width;
        else {
            col.width = width;
        }

        col.dataType = infoFrom.dataType;
        col.align = infoFrom.align;
        col.format = infoFrom.format;
        col.visible = true;
        if (infoFrom[nameof<ColumnInfo>("hidden")] === true)
            col.visible = false;
        if (infoFrom[nameof<ColumnInfo>("visible")] === false)
            col.visible = false;

        col.allowSorting = false;
        col.isReadOnly = infoFrom.isReadOnly || infoFrom.nonEditable;
        if (infoFrom[nameof<ColumnInfo>("locked")] === true)
            col.isReadOnly = true;
    }


    // TODO remove temp code reading mock data
    static getTestViewInfo(json: any): ViewInfo {
        //let json = View.MockData.getViewInfoData();
        const descriptionOrNameFieldName = json.view.descriptionOrNameFieldName;
        const viewRecTypeId = json.view.viewRecTypeId;
        const viewCols: ViewColumn[] = new Array<ViewColumn>();
        const viewSorts: ViewSortInfo[] = new Array<ViewSortInfo>();
        const viewConds: ViewConditionInfo[] = new Array<ViewConditionInfo>();
        let ii: number;

        if (json.view.columns) {
            for (ii = 0; ii < json.view.columns.length; ++ii) {
                const jsonCol = json.view.columns[ii];
                let fieldName = jsonCol.fieldName.replace(" ", ""); // make sure there are no stray spaces in the fieldName

                let viewCol: ViewColumn = new ViewColumn(
                    fieldName,
                    jsonCol.dataType,//ViewUtils.getDataTypeFromString(jsonCol["type"]),
                    jsonCol.fieldDisplayName,
                    jsonCol.width,
                    jsonCol.align,
                    jsonCol.format);

                // some less common columns...
                viewCol.hidden = (jsonCol.hidden == true);
                viewCol.locked = (jsonCol.locked == true);
                viewCol.nonEditable = (jsonCol.nonEditable == true);
                viewCol.isReadOnly = (jsonCol.isReadOnly == true);
                viewCol.dataEntryMode = (jsonCol.dataEntryMode);

                viewCols[ii] = viewCol;
            }
        }
        if (json.view.sorts) {
            for (ii = 0; ii < json.view.sorts.length; ++ii) {
                const jsonSort = json.view.sorts[ii];
                const fieldName = jsonSort.fieldName;
                const groupHeadDescripOrName: GroupOverrideDescripOrName = jsonSort.groupHeadDescripOrName;
                const groupTailDescripOrName: GroupOverrideDescripOrName = jsonSort.groupTailDescripOrName;
                const groupHeadOverrides: GroupOverride[] = jsonSort.groupHeadOverrides;
                const groupTailOverrides: GroupOverride[] = jsonSort.groupTailOverrides;
                let grouping = GroupMode.None;

                switch (jsonSort.group) {
                    case "headTotals":
                    case "headingTotals":
                        grouping = GroupMode.HeadTotals;
                        break;
                    case "headings":
                        grouping = GroupMode.Headings;
                        break;
                    case "tailTotals":
                        grouping = GroupMode.TailTotals;
                        break;
                    case "headingsAndTailTotals":
                        grouping = GroupMode.HeadingsAndTailTotals;
                        break;
                }

                let dataType = jsonSort.dataType;//ViewUtils.getDataTypeFromString(jsonSort["type"]);

                const viewSort: ViewSortInfo = new ViewSortInfo(viewRecTypeId, fieldName, dataType, grouping, groupHeadDescripOrName, groupHeadOverrides, groupTailDescripOrName, groupTailOverrides);

                viewSort.separators = jsonSort.separators;
                viewSort.descending = jsonSort.descending;

                viewSorts[ii] = viewSort;
            }
        }

        if (json.view.conditions) {
            for (ii = 0; ii < json.view.conditions.length; ++ii) {
                const jsonCond = json.view.conditions[ii];
                const fieldName = jsonCond.fieldName;
                const fieldDisplayName = jsonCond.fieldDisplayName;
                const criteria: ConditionCriteria = jsonCond.criteria;
                const value: any = jsonCond.value;
                const dataType = jsonCond.dataType;

                const viewCond: ViewConditionInfo = new ViewConditionInfo (viewRecTypeId,
                    fieldName,
                    fieldDisplayName,
                    dataType,
                    criteria,
                    value);

                viewConds[ii] = viewCond;
            }
        }

        let grandTotalRow: GrandTotalRowInfo | undefined;        
        if (json.view.grandTotalRow)
            grandTotalRow = new GrandTotalRowInfo(json.view.grandTotalRow.showGrandTotal, json.view.grandTotalRow.displayInColumn, json.view.grandTotalRow.displayAs, json.view.grandTotalRow.displayAsIsCurlyKeys, json.view.grandTotalRow.showAsFirstRow);

        const viewInfo = new ViewInfo(viewRecTypeId, json.view.name, descriptionOrNameFieldName, grandTotalRow, viewCols, viewSorts, viewConds);
        // Copy key
        viewInfo.key = json.view.key;

        if (json.view.freezeColumnsFieldName) {
            // TODO: solve IE problem display in frozen column cell values
            //viewInfo.freezeColumnsFieldName = json.view.freezeColumnsFieldName;
        }

        if (json.view.viewRecSubTypeCode)
            viewInfo.viewRecSubTypeCode = json.view.viewRecSubTypeCode;

        viewInfo.id = 0;
        return viewInfo;
    }

    // TODO remove temp code reading mock data
    static getMockViewInfoNameList(): Array<string> {
        return MockData.getViewInfoNameList();
    }

    // This takes a string like "{{wbsItems.Division.code}} : {{wbsItems.Division.name}}" and replaces the keys with 
    // values using ViewRec.getFieldValue().  Example: "3000 : Concrete"
    static resolveFieldNameCurlyKeys(valueRec: FieldValueRec, input: string, dataType: DataType): string | number | boolean {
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
                keywordEnd = length - 1;
            }

            let fieldName = input.substr(keywordStart + 2, (keywordEnd - keywordStart) - 2);

            fieldName = fieldName.replace(" ", ""); // remove stray spaces from fieldname

            let value = valueRec.getFieldValue(fieldName);
            let typeofValue = typeof value;

            if (typeofValue === "undefined") {
                if (dataType === DataType.Number) {
                    value = 0;
                } else if (dataType === DataType.Boolean) {
                    value = false;
                }

                typeofValue = typeof value;
            }

            if (typeofValue === "number" && dataType === DataType.String) {
                value = LocaleFormats.getFormattedNumberText(value, "V4", valueRec); // TODO we will use a default format for now
            } else if (typeof value === "boolean" && dataType === DataType.String) {
                value = value ? "true" : "false";  // TODO 
            }

            if (value)
                output += value.toString();

            index = keywordEnd + 2;
        }

        if (dataType === DataType.Number || dataType === DataType.Boolean)
            output = eval(output);

        return output;
    } 

    // This takes a string like "{{takeoffQuantity}} : {{takeoffUnit}}" and returns an array of the keys, i.e.  [ "takeoffQuantity", "takeoffUnit"]
    // values using ViewRec.getFieldValue().  Example: "3000 : Concrete"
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
                keywordEnd = length - 1;
            }

            const fieldName = input.substr(keywordStart + 2, (keywordEnd - keywordStart) - 2);
            fieldNames.push(fieldName);

            index = keywordEnd + 2;
        }

        return fieldNames;
    } 

/*
    static getOverrideValue(viewRec: IViewRec, fieldName, sorts: ViewSortInfo[], valueGetter: (viewRec: IViewRec, fieldName: string) => any): any {
        let value = null;

        // group rows can display calulated values or values from other records for certain fields
        if (viewRec.groupType != ViewRecGroupType.None) {
            let groupDisplayUndefined: ViewSortInfoColumnDisplayOverride = null;
            let groupDisplay: ViewSortInfoColumnDisplayOverride[] = null;

            if (sorts) {
                if (viewRec.groupType === ViewRecGroupType.HeadTotal || viewRec.groupType === ViewRecGroupType.Heading) {
                    groupDisplayUndefined = sorts[viewRec.level].groupHeadDisplayUndefined;
                    groupDisplay = sorts[viewRec.level].groupHeadDisplay;
                } else if (viewRec.groupType === ViewRecGroupType.TailTotal) {
                    groupDisplayUndefined = sorts[viewRec.level].groupTailDisplayUndefined;
                    groupDisplay = sorts[viewRec.level].groupTailDisplay;
                }
            }

            if (groupDisplayUndefined &&
                groupDisplayUndefined.fieldNameOfColumn == fieldName &&
                groupDisplayUndefined.fieldNameTestUndefined &&
                typeof valueGetter(viewRec, groupDisplayUndefined.fieldNameTestUndefined) == "undefined") {
                let override;
                if (!groupDisplayUndefined.overrideIsCurlyKeys)
                    override = groupDisplayUndefined.overrideValue;
                else
                    override = ViewUtils.resolveFieldNameCurlyKeys(viewRec, groupDisplayUndefined.overrideValue, groupDisplayUndefined.dataType, valueGetter);

                value = override;
            } else if (groupDisplay) {
                for (let entry of groupDisplay) {
                    if (entry.fieldNameOfColumn == fieldName) {
                        let override;
                        if (entry.overrideIsCurlyKeys) {
                            override = ViewUtils.resolveFieldNameCurlyKeys(viewRec, entry.overrideValue, entry.dataType);
                        }
                        else {
                            override = valueGetter(viewRec, entry.overrideValue);
                        }

                        value = override;
                        break;
                    }
                }
            }
        }

        return value;
    }
*/

    static getOverrideFieldName(viewRec: ViewRec, fieldName, sorts: ViewSortInfo[]): any {
        let groupType = viewRec.groupType;
        let groupOverrides: GroupOverride[] | undefined;

        if (sorts) {
            if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading) {
                groupOverrides = sorts[viewRec.level].groupHeadOverrides;
            } else if (groupType === ViewRecGroupType.TailTotal) {
                groupOverrides = sorts[viewRec.level].groupTailOverrides;
            }
        }

        if (groupOverrides != undefined) {
            for (let entry of groupOverrides) {
                if (entry.fieldNameOfColumn == fieldName) {
                    return entry.overrideFieldName;
                }
            }
        }

        return fieldName;
    }

    static jsonAble(item: Object, skip: string[] | undefined = undefined): Object {
        let temp: Object = {};

        Object.keys(item).forEach(k => {
            if (skip == undefined || skip.indexOf(k) < 0) {
                let value = item[k];
                let type = typeof value;

                if (type === "string" || type === "number" || type === "boolean") {
                    temp[k] = value;
                } else {
                    TwineException.logException("jsonAble includes non-primitive");
                }

            }
        });

        return temp;
    }


    public static setProgress(caption: string) {
        //this._messageService.sendMessage({
        //    id: "",
        //    type: Controllers.Spreadsheet.StatusBarController.insertStatusEntry,
        //    isExternal: false,
        //    content: {
        //        index: 0,
        //        entry: { fieldName: "progressMeter", caption: "Progress", value: caption }
        //    }
        //});
    }

    public static clearProgress() {
        //this._messageService.sendMessage({
        //    id: "",
        //    type: Controllers.Spreadsheet.StatusBarController.removeStatusEntry,
        //    isExternal: false,
        //    content: {
        //        fieldName: "progressMeter"
        //    }
        //});
    }

    //public static addToUniqueStringArray(value: string, stringArray: string[]): boolean {
    //    for (let ix = 0; ix < stringArray.length; ix++) {
    //        if (stringArray[ix] === value)
    //            return false;
    //    }

    //    stringArray.push(value);
    //    return true;
    //}


    static getTickCount(): number {
        const now = new Date();
        const ticks = now.getTime();

        return ticks;
    }
}

/*
export declare enum GridSelectionMode {
    None = 0,
    Cells = 1,
    Rows = 2,
    Columns = 3
}

// just brainstorming...
export class GridSelection {
    range: CellRange;
    mode: GridSelectionMode;
    nonContiguous: Array<CellRange>; // all members are treated as having the same mode

    constructor(rowIndex?: number, colIndex?: number, rowIndex2?: number, colIndex2?: number) {
        this.range = new CellRange(rowIndex, colIndex, rowIndex2, colIndex2)
        if (rowIndex == -1)
            this.mode = GridSelectionMode.Columns;
        else if (colIndex == -1)
            this.mode = GridSelectionMode.Rows;
        else 
            this.mode = GridSelectionMode.Cells;

        this.nonContiguous = [];
    }

    addRange(rowIndex?: number, colIndex?: number, rowIndex2?: number, colIndex2?: number) {
        let range = new CellRange(rowIndex, colIndex, rowIndex2, colIndex2);
        if (this.mode == GridSelectionMode.None)
            this.range = range;
        else {
            // TODO: validation that added data is of right mode
            // Also might want to do merging (so if user selects row 10, then selects row 12,
            // the selects row 11: convert those to a single range, clear nonContiguous)
            this.nonContiguous.push(range);
        }
    }

    clear() {
        this.range = new CellRange(0, 0, 0, 0);
        this.mode = GridSelectionMode.None;
        if (this.nonContiguous)
            this.nonContiguous.clear();
    }

    isRowSelected(rowIndex): boolean {
        if (this.mode != GridSelectionMode.Rows)
            return false;

        if (rowIndex >= this.range.row && rowIndex <= this.range.row2)
            return true;

        if (this.nonContiguous) {
            for (let range of this.nonContiguous) {
                if (rowIndex >= range.row && rowIndex <= range.row2)
                    return true;
            }
        }

        return false;
    }

    isColumnSelected(colIndex): boolean {
        if (this.mode != GridSelectionMode.Columns)
            return false;

        if (colIndex >= this.range.col && colIndex <= this.range.col2)
            return true;

        if (this.nonContiguous) {
            for (let range of this.nonContiguous) {
                if (colIndex >= range.col && colIndex <= range.col2)
                    return true;
            }
        }

        return false;
    }

    private _isCellInRange(rowIndex: number, colIndex: number, range: CellRange, mode: GridSelectionMode): boolean {
        if (mode == GridSelectionMode.None)
            return false;

        if (mode == GridSelectionMode.Columns && colIndex >= range.col && colIndex <= range.col2)
            return true;

        if (mode == GridSelectionMode.Rows && rowIndex >= range.row && rowIndex <= range.row2)
            return true;

        if (mode == GridSelectionMode.Cells && rowIndex >= this.range.row && rowIndex <= this.range.row2 && colIndex >= this.range.col && colIndex <= this.range.col2)
            return true;

        return false;
    }

    isSingleCellSelected(): boolean {
        if (this.mode != GridSelectionMode.Cells)
            return false;

        if (this.range.row != this.range.row2 || this.range.col != this.range.col2)
            return false;

        if (this.nonContiguous)
            return false;

        return true;
    }

    isSingleColumnSelected(): boolean {
        if (this.mode != GridSelectionMode.Columns)
            return false;

        if (this.range.col != this.range.col2)
            return false;

        if (this.nonContiguous)
            return false;

        return true;
    }

    isSingleRowSelected(): boolean {
        if (this.mode != GridSelectionMode.Rows)
            return false;

        if (this.range.row != this.range.row2)
            return false;

        if (this.nonContiguous)
            return false;

        return true;
    }

    isCellSelected(rowIndex, colIndex): boolean {
        if (this._isCellInRange(rowIndex, colIndex, this.range, this.mode))
            return true;

        if (this.nonContiguous) {
            for (let ix = 0; ix < this.nonContiguous.length; ++ix) {
                let range = this.nonContiguous[ix];
                if (this._isCellInRange(rowIndex, colIndex, range, this.mode))
                    return true;
            }
        }

        return false;
    }
}
*/
/*
export class RowRange {
    firstRowIndex: number;
    numberOfRows: number;

    constructor(firstRowIndex: number, numberOfRows: number) {
        this.firstRowIndex = firstRowIndex;
        this.numberOfRows = numberOfRows;
    }
}
*/

export interface ItemField {
    id: number;
    fieldName: string;
}

export interface ItemFieldWithType extends ItemField {
    recTypeId: string;
}

export interface GridCell{
    rowIndex: number;
    colIndex: number;
}

export const enum ViewRecGroupType {
    None = 0,
    Heading = 1,
    HeadTotal = 2,
    TailTotal = 3,
    Separator = 4,
    GrandTotal = 5,
    CombinedTotal = 6 // maybe...
};

export interface FieldValueRec {
    setFieldValue: (fieldName: string, value: any) => any;
    getFieldValue: (fieldName: string) => any;
}

// generalize how the grid works
export interface ViewRec extends FieldValueRec {
    id: number; // unique id of record, greater than 0.  View system can use negative ids for its own purposes

    setRecType: (type: string) => void;
    getRecType: () => string;

    isDeleted: boolean;

    order: number;  // this might not be populated

    level: number;
    groupType: ViewRecGroupType;
    sorts: ViewSortInfo[]; // can be used by the record to display group rows the way it wants

    // one possible solution to the "order" field problem
    thisTypeOfRecordHasOrderField: () => boolean;

    compareFields: (toViewRec: ViewRec, sortInfos: SortInfo[], numericTextAsNumber: boolean) => number;

    setFieldValue: (fieldName: string, value: any) => any;
    getFieldValue: (fieldName: string) => any;
    copyFieldValue: (copyFrom: ViewRec, fieldName: string) => any; // this could be accomplished by a setFieldValue(getFieldValue()) but there may be efficiencies to do it in one step or some other way

    // Returns true if the change went through.  The change can return false if the new field value is 
    // same as the old field value, or if the change was rejected due to breaking some sort of rules
    userChangedField: (fieldName: string, value: any) => boolean;

    fieldChangeRequiresRetotal: (fieldName: string) => boolean;
    fieldChangeAllowed: (fieldName: string) => boolean;

    // If the data for a cell is underdefined or null, this can be transformed to something "default", eg. 0 or "<empty>" or whatever.
    displayUndefinedOrNullAs: (fieldName: string, dataType: DataType, isNull: boolean) => any;

    formatDataForDisplay: (value: any, fieldName: string, dataType: DataType, format: string) => string;

    // return null for normal coloring
    getCellBackgroundColorOverride: (colorOrig: string | undefined, fieldName: string) => string | undefined;
    getCellTextColorOverride: (colorOrig: string | undefined, fieldName: string) => string | undefined;

    // used to generate totaling rows - it is up to the record to decide what colums are totals and how to total them 
    zeroOutTotals: () => void;
    addToTotals: (fromRec: ViewRec, createProps: boolean) => void;
    subtractFromTotals: (fromRec: ViewRec, createProps: boolean) => void;
    copyTotals: (fromRec: ViewRec, createProps: boolean) => void;
    totalsComplete: () => void; // when we have a row that we know is done being added to, it may want to do some final recalc and it probably does not want to do that every time it is added to

    // 
    clone: (copyFrom: ViewRec) => void;

    // This gives record a chance to modify the Row object after the viewrec has been attached to it.  For
    // example, row.visible could be set to true if this item needs to be hidden initially
    rowCreated: (row: Row) => void;

    getChildItems: () => ViewRec[];
    hasChildItems: boolean; // we could get by with just checking getChildren() for undefined or empty, but might be expensive to acquire the child list
}

// Not really sure about this - the idea is that any type of record in the grid has a parent.
// This is helpful for locating a master list of fieldinfos approriate for the data in the grid
// For now, the parent of grid is: 
//      EstimateItem -> Estimate 
//      WbsItem -> WbsType 
//      WbsType -> Estimate
//      CostType -> Estimate
//
export interface ViewRecParent {
    id: number; // unique id of container
    name: string;

    getAllChildren(recTypeId: string);

    // these are handy for statusbar stuff 
    setFieldValue: (fieldName: string, value: any) => any;
    getFieldValue: (fieldName: string) => any;

    getFieldInfoList: (recTypeId: string) => FieldInfo[];
}

// The viewState is given a ViewRecManager to off load certain actions to the owner of the viewRecs
export interface ViewRecManager {
    viewRecTypeId: string;
    viewRecParent: ViewRecParent | undefined;
    setViewInfo: (viewInfo: ViewInfo) => boolean;
    refreshRows: (viewRecTypeId: string) => Promise<Array<Row>>;
    fieldWasChanged: (viewRec: ViewRec, fieldName: string, changeMethod: string) => boolean;
    createBlankItem: (recTypeId: string) => ViewRec | undefined;
    // given a type and id and field name, and the type that the view is displaying, return 
    // a list of records that are effected in the viewTable along with their field name in the viewTable.
    resolveToRecsAndField: (viewRec: ViewRec, fieldName: string, recTypeIdTo: string) => { viewRecs: ViewRec[], fieldName: string };
}

// this is a just a sample for how to make a simple viewrec
export class BasicViewRec implements ViewRec {

    typeId: string;
    id: number;
    parentId: number;
    order: number;
    level: number;
    isDeleted: boolean;

    recTypeId: string;
    groupType: ViewRecGroupType;
    sorts: ViewSortInfo[];
    // just some simple sample fields 
    quantity: number;
    unitPrice: number;
    total: number;

    constructor(parentId: number, recTypeId: string, id: number = 0) {
        this.parentId = parentId;
        this.id = id;
        this.recTypeId = recTypeId;
        this.groupType = ViewRecGroupType.None;
    }

    getRecType(): string {
        return this.recTypeId;
    }

    setRecType(recTypeId: string): void {
        this.recTypeId = recTypeId;
    }

    thisTypeOfRecordHasOrderField(): boolean {
        return false;
    }

    displayUndefinedOrNullAs(fieldName: string, dataType: DataType, isNull: boolean): any {
        return isNull ? null : undefined; // don't do anything special
    }

    formatDataForDisplay(value: any, fieldName: string, dataType: DataType, format: string): string {
        let result = value.toString();
        return result;
    }

    copyFieldValue(recFrom: ViewRec, fieldName: string): any {
        this[fieldName] = recFrom[fieldName];
    }

    setFieldValue(fieldName: string, value: any): any {
        //return FieldUtils.setValueFromPropertyPath(this, fieldName, value);
        this[fieldName] = value;
        return value;
    }

    getFieldValue(fieldName: string): any {
        //return FieldUtils.getValueFromPropertyPath(this, fieldName);
        return this[fieldName];
    }

    fieldChangeRequiresRetotal(fieldName: string): boolean {
        return true; 
    }

    fieldChangeAllowed(fieldName: string): boolean {
        return true;
    }

    getCellBackgroundColorOverride(colorOrig: string | undefined, fieldName: string | undefined): string | undefined {
        return undefined;
    }

    getCellTextColorOverride(colorOrig: string, fieldName: string): string | undefined {
        return undefined;
    }

    compareFields(recTo: ViewRec, sortInfo: SortInfo[], numericTextAsNumber: boolean): number {
        const numberOfFields = sortInfo.length;

        if (recTo == undefined)
            return 1;

        for (let ix = 0; ix < numberOfFields; ix++) {
            const fieldName = sortInfo[ix].fieldName;
            const descending = sortInfo[ix].descending;
            const value1 = this.getFieldValue(fieldName);
            const value2 = recTo.getFieldValue(fieldName);

            if (value1 === value2)
                continue;

            const typeofValue1 = typeof value1;
            const typeofValue2 = typeof value2;

            if (typeofValue1 === "undefined" && typeofValue2 === "undefined")
                continue;

            if (typeofValue1 === "undefined") {
                return descending ? 1 : -1;
            } else if (typeofValue2 === "undefined") {
                return descending ? -1 : 1;
            }

            if (typeofValue1 === "string" &&
                typeofValue2 === "string") {
                let cmp = value1.compareAlphaNumeric(value2);
                if (cmp !== 0) {
                    if (descending)
                        cmp = -cmp;

                    return cmp;
                }
            }

            if (value1 < value2) {
                return descending ? 1 : -1;
            }

            if (value1 > value2) {
                return descending ? -1 : 1;
            }
        }

        return 0;
    }

    totalsComplete(): void {
        this.unitPrice = 0;
        if (this.quantity)
            this.unitPrice = this.total / this.quantity;
    }

    zeroOutTotals(): void {
        this.total = 0;
    }

    addToTotals(fromRec: BasicViewRec, createProps: boolean): void {

        // in case it is undefiend
        this.total = Object.defaultIfUndefined<number>(this.total, 0);
        let fromTotal = Object.defaultIfUndefined<number>(fromRec.total, 0);

        this.total += fromTotal;
    }

    subtractFromTotals(fromRec: BasicViewRec, createProps: boolean): void {
        // in case it is undefiend
        this.total = Object.defaultIfUndefined<number>(this.total, 0);
        let fromTotal = Object.defaultIfUndefined<number>(fromRec.total, 0);

        this.total -= fromTotal;
    }

    copyTotals(fromRec: BasicViewRec, createProps: boolean): void {
        this.total = fromRec.total;
    }

    // copy the "normal" unique fields from an entity to another object
    clone(fromRec: BasicViewRec): void {
        this.quantity = fromRec.quantity;
        this.unitPrice = fromRec.unitPrice;
        this.total = fromRec.total;
    }

    rowCreated(row: Row): void {
    }

    getChildItems(): ViewRec[] {
        return [];
    }

    get hasChildItems(): boolean {
        return false;
    }

    userChangedField(fieldName: string, value: any): boolean {
        let oldValue = this[fieldName];

        this[fieldName] = value;

        switch (fieldName) {
            case "quantity":
                this.total = this.quantity * this.unitPrice;
                break;

            case "unitPrice":
                this.total = this.quantity * this.unitPrice;
                break;

            case "total":
                this.quantity = Object.defaultIfUndefined<number>(this.quantity, 1);

                this.unitPrice = this.total / this.quantity;
                break;
        }

        return oldValue !== value;
    }
}

