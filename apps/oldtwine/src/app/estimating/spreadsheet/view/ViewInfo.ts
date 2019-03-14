import { DataType } from 'wijmo/wijmo'
import { SortInfo, FieldInfoBase, DataEntryMode } from '../data/FieldInfo'
import { ViewRec, ViewUtils } from './ViewUtils'
import { ViewInfoDto } from "../../../../common/dto/ViewInfo"


// ViewInfo is like a WInEst Filter



export interface ColumnInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    align: string;
    width: string;
    format: string;
    hidden: boolean;
    visible: boolean; // this is usally just "! hidden", but not necessarily.  "hidden" is user-settable state, whereas visible is used by the grid
    isReadOnly: boolean;
    nonEditable: boolean;
    locked: boolean;
    dataEntryMode: DataEntryMode
}

// something like a WInEst fieldinfo+spreadcol
export class ViewColumn implements ColumnInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    align: string;
    width: any;
    format: string;
    isReadOnly: boolean;
    hideRightGridline: boolean;
    hideRightGridlineInColumnHeader: boolean;
    nonEditable: boolean; // is this column typeable into, based on the data
    hidden: boolean;
    visible: boolean;
    dataEntryMode: DataEntryMode;
    locked: boolean; // has the user locked out editing, even though the data type allows it
    //textColor: string; // option override of text color
    //backgroundColor: string;  // option override of background color
    //forEachType: number; // used to generate multiple columns
    viewInfo: ViewInfo; // wire this up when column is added to a viewInfo

    constructor(fieldName: string,
        dataType: DataType,
        fieldDisplayName: string,
        width: any = 60,
        align: string = "left",
        format?: string,
        isReadOnly: boolean = false) {
        //this.index = index;
        this.dataType = dataType;
        this.fieldDisplayName = fieldDisplayName;
        this.fieldName = fieldName;
        this.width = width;
        this.align = align;
        this.isReadOnly = isReadOnly;
        // TODO: FIX! Is there a default format?  If undefined is correct, then the variable needs "| undefined"
        // and some additional checking will probably be required.
        this.format = format ? format : "";
        this.hidden = false;
        this.nonEditable = false;
        this.locked = false;
        this.hideRightGridline = false;
        this.hideRightGridlineInColumnHeader = false;
        this.visible = true;
        this.dataEntryMode = DataEntryMode.TextInput;
    }

    jsonAble(): Object {
        return ViewUtils.jsonAble(this, ["viewInfo"]);
    }
}

// these are arranged as ordinals, but they are also mask bits
export enum GroupMode {
    None = 0,
    Headings = 1,
    TailTotals = 2,
    HeadingsAndTailTotals = 3,
    HeadTotals = 4
}

export class GrandTotalRowInfo {
    showGrandTotal: boolean;
    showAsFirstRow: boolean;
    displayInColumn: string;
    displayAs: string;
    displayAsIsCurlyKeys: boolean;

    constructor(showGrandTotal: boolean, displayInColumn: string, displayAs: string, displayAsIsCurlyKeys: boolean = false, showAsFirstRow: boolean = false)
    {
        this.showGrandTotal = showGrandTotal;
        this.displayInColumn = displayInColumn;
        this.displayAs = displayAs;
        this.displayAsIsCurlyKeys = displayAsIsCurlyKeys;
        this.showAsFirstRow = showAsFirstRow;
    }

    jsonAble(): Object {
        return ViewUtils.jsonAble(this);//, ["viewInfo"]);
    }

    getRowText(viewRec: ViewRec): string {
        if (!String.undefinedOrEmpty(this.displayAs))
            return "Grand Total"; // TODO pull from preferences?

        if (this.displayAsIsCurlyKeys)
            return ViewUtils.resolveFieldNameCurlyKeys(viewRec, this.displayAs, DataType.String).toString();

        if (String.undefinedOrEmpty(this.displayAs))
            return "";

        return this.displayAs;
    }


}

export class GroupOverride {
    fieldNameOfColumn: string;
    dataType: DataType;
    overrideFieldName: string;

    constructor(fieldNameOfColumn: string, dataType: DataType, overrideFieldName: string) {
        this.fieldNameOfColumn = fieldNameOfColumn;
        this.dataType = dataType;
        this.overrideFieldName = overrideFieldName;
    }
}

export class GroupOverrideDescripOrName {
    fieldNameOfColumn: string;
    dataType: DataType;
    display: string; // curlykeys string
    displayUnassigned: string; // curlykeys string
    fieldNameTestUnassigned: string;

    constructor(fieldNameOfColumn: string, dataType: DataType, display: string, displayUnassigned: string, fieldNameTestUnassigned: string) {
        this.fieldNameOfColumn = fieldNameOfColumn;
        this.dataType = dataType;
        this.display = display;
        this.displayUnassigned = displayUnassigned;
        this.fieldNameTestUnassigned = fieldNameTestUnassigned;
    }

    jsonAble(): Object {
        return ViewUtils.jsonAble(this);//, ["viewInfo"]);
    }
}

// something like a WinEst sort
export class ViewSortInfo implements SortInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    descending: boolean;
    separators: boolean;
    grouping: GroupMode;
    groupHeadOverrides: GroupOverride[] | undefined;
    groupTailOverrides: GroupOverride[] | undefined;
    groupHeadDescripOrName: GroupOverrideDescripOrName | undefined;
    groupTailDescripOrName: GroupOverrideDescripOrName | undefined;

    recTypeId: string = ""; // TODO: a way of detecting that a ViewInfo is approproate to display records of a particular type

    viewInfo: ViewInfo; // wire this up when sort is added to a viewInfo

    constructor(recTypeId: string, fieldName: string, dataType: DataType, grouping: GroupMode, groupHeadDescripOrName?: GroupOverrideDescripOrName, groupHeadOverrides?: GroupOverride[], groupTailDescripOrName?: GroupOverrideDescripOrName, groupTailOverrides?: GroupOverride[]) {
        this.recTypeId = recTypeId;
        this.dataType = dataType;
        this.fieldName = fieldName;
        this.grouping = grouping;
        this.groupHeadDescripOrName = groupHeadDescripOrName;
        this.groupTailDescripOrName = groupTailDescripOrName;
        this.groupHeadOverrides = groupHeadOverrides;
        this.groupTailOverrides = groupTailOverrides;
    }

    jsonAble(): Object {
        let skip = ["viewInfo"];
        let temp: Object = {};

        Object.keys(this).forEach(k => {
            if (skip.indexOf(k) < 0) {
                let value = this[k];
                let type = typeof value;

                if (type === "string" || type === "number" || type === "boolean") {
                    temp[k] = value;
                } else if (k == "groupHeadDescripOrName" || k == "groupTailDescripOrName") {
                    temp[k] = value;
                } else if (k == "groupHeadOverrides" || k == "groupTailOverrides") {
                    temp[k] = value;
                }
            }
        });

        return temp;
    }
}

export enum ConditionCriteria {
    LessThan = 0,
    LessThanOrEqualTo = 1,
    EqualTo = 2,
    GreaterThanOrEqualTo = 3,
    GreaterThan = 4,
    NotEqualTo = 5,
    Contains = 6,
    BeginsWith = 7,
    EndsWith = 8,
    IsAssigned = 9,
    InSetOfValues = 10
}

export enum ConditionFlag {

}

// something like a WinEst condition member
// TODO: implement this class
export class ViewConditionInfo implements FieldInfoBase {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    criteria: ConditionCriteria;
    matchCase: boolean; // for string data
    value: any;
    compareToOtherFieldName: string;
    booleanOr: boolean;
    not: boolean;
    recTypeId: string;

    viewInfo: ViewInfo; // wire this up when condition is added to a viewInfo

    constructor(recTypeId: string, fieldName: string, fieldDisplayName: string, dataType: DataType, criteria: ConditionCriteria = ConditionCriteria.IsAssigned, value:any = null) {
        this.recTypeId = recTypeId;
        this.fieldName = fieldName;
        this.fieldDisplayName = fieldDisplayName;
        this.criteria = criteria;
        this.value = value;
        this.matchCase = false;
        this.compareToOtherFieldName = "";
        this.booleanOr = false;
        this.not = false;
        this.recTypeId = "";
    }

    jsonAble(): Object {
        return ViewUtils.jsonAble(this, ["viewInfo"]);
    }
}

export enum ViewInfoKeys {
    AllItemDetails = "AllItemDetails",
    CostTypes = "CostTypes",
    WbsItemHierarchical2 = "WbsItemHierarchical2",
    FormulaVariableChoices = "FormulaVariableChoices",
    FormulaVariables = "FormulaVariables",
    Formulas = "Formulas",
    ItemsInTakeoffOrder = "ItemsInTakeoffOrder",
    PassTable = "PassTable",
    TotalsByLocation = "TotalsByLocation",
    TotalsByDivision = "TotalsByDivision",
    TotalsByMinorSection = "TotalsByMinorSection",
    UnitAbbreviations ="UnitAbbreviations",
    UnitOfMeasures = "UnitOfMeasures",
    UnitTypes = "UnitTypes",
    WbsTypes = "WbsTypes",
    WbsItemJobCostCategory = "WbsItemJobCostCategory",
    WbsItemFlat = "WbsItemFlat",
    WbsItemHierarchical = "WbsItemHierarchical"
}

// something like a WinEst filter
export class ViewInfo {
    id: number;

    name: string;
    // Unique key to identify view info since its id is 0 for all and viewRecTypeId can be the same w/ others
    key: string;
    columns: Array<ViewColumn>;
    sorts: Array<ViewSortInfo>;
    conditions: Array<ViewConditionInfo>;
    grandTotalRowInfo: GrandTotalRowInfo | undefined;
    showDebugColumns: boolean;
    debugColumnNames: string[];
    freezeColumnsFieldName: string;
    changedByUser: boolean = false;  // the user changed this view info in some way (added a column, change a column format, etc)
    //sortInfoSpecialLastFieldName: string = "item"; // the magic field that is at the end of every set of sorts in the UI (at the moment).  TODO: come up with a better way to do this
    descriptionOrNameFieldName: string; // This is whatever the user decides.  It is the field that gets indented for nested sorts, also the field where "Grand Total" goes on grand total rows
    viewRecTypeId: string;
    viewRecSubTypeCode: string; // just an idea for differntiating filter types further, so for a WbsItem filter, you could specify the WbsType.code
    defaultNumberFormat: string;

    constructor(
        viewRecTypeId?: string,
        name?: string,
        descriptionOrNameFieldName?: string,
        grandTotalRowInfo?: GrandTotalRowInfo,
        columns?: ViewColumn[],
        sorts?: ViewSortInfo[],
        conditions?: ViewConditionInfo[]) {

        this.viewRecTypeId = viewRecTypeId ? viewRecTypeId : "";
        this.name = name ? name : "";
        this.columns = columns ? columns : [];
        this.sorts = sorts ? sorts : [];
        this.conditions = conditions ? conditions : [];
        this.descriptionOrNameFieldName = descriptionOrNameFieldName ? descriptionOrNameFieldName : "";
        this.grandTotalRowInfo = grandTotalRowInfo;

        this.debugColumnNames = ["id", "level", "typeId"];
        this.defaultNumberFormat = "V8";  // when we don't have a format to use, fall back on this.  Note that if using any local-specific formatting on columsn, need to change this too

        if (String.undefinedOrEmpty(this.descriptionOrNameFieldName))
            this.descriptionOrNameFieldName = "description";

        this.columns.forEach((v) => { v.viewInfo = this;});
        this.sorts.forEach((v) => {v.viewInfo = this;});
        this.conditions.forEach((v) => {v.viewInfo = this;});

        // TODO: until figure out problem with IE, which fails to pain the non scrolling rows
        /*
        if (typeId === EstimateItem.typeId)
            this.freezeColumnsFieldName = "takeoffUnit";
        */

        this.showDebugColumns = false;
        this.grandTotalRowInfo = grandTotalRowInfo;
    }

    jsonAble(): Object {
        const nameof = <T>(name: keyof T) => name;
        let temp = { };
        let skip: string[] = [];

        Object.keys(this).forEach(k => {
            if (skip.indexOf(k) < 0) {
                let value = this[k];
                let type = typeof value;

                if (type === "string" || type === "number" || type === "boolean") {
                    temp[k] = value;
                }
            }
        });


        let columns: Object[] = [];
        this.columns.forEach(column => columns.push(column.jsonAble()));
        temp[nameof<ViewInfo>("columns")] = columns;

        let sorts: Object[] = [];
        this.sorts.forEach(sort => sorts.push(sort.jsonAble()));
        temp[nameof<ViewInfo>("sorts")] = sorts;

        let conditions: Object[] = [];
        this.conditions.forEach(condition => conditions.push(condition.jsonAble()));
        temp[nameof<ViewInfo>("conditions")] = conditions;

        temp[nameof<ViewInfo>("grandTotalRowInfo")] = this.grandTotalRowInfo ? this.grandTotalRowInfo.jsonAble() : {};

        return temp;
    }

    // This name is slightly a lie - we really return the last group sort index + 1.
    // We actually allow "gaps" in the grouping (e.g Sort[0] groups and Sort[2] groups but Sort[1] does not).  We will return 3 because
    // users of this routine don't care about gap's.  They want know how many working recs they need to prepare for grouping, indexed by level.
    get numberOfGroups(): number {
        let groupCount = 0;

        for (let ix = 0; ix < this.sorts.length; ++ix) {
            if (this.sorts[ix].grouping !== GroupMode.None)
                groupCount = ix+1;
        }

        return groupCount;
    }

    get numberOfGroupsNoGaps(): number {
        let groupCount = 0;

        for (let sort of this.sorts) {
            if (sort.grouping !== GroupMode.None)
                groupCount++;
        }

        return groupCount;
    }

    get hasGrouping() {
        return this.numberOfGroups > 0;
    }

    private getDebugColumns(): Array<ViewColumn> {
        const columns: Array<ViewColumn> = [];

        for (let ix = 0; ix < this.debugColumnNames.length; ++ix) {
            const name = this.debugColumnNames[ix];
            const column = new ViewColumn(name, DataType.Number, name);
            column.hidden = false;
            columns.push(column);
        }

        return columns;
    }

     // This takes a string like "{{takeoffQuantity}} : {{takeoffUnit}}" and returns an array of the keys, i.e.  [ "takeoffQuantity", "takeoffUnit"]
     getCurlyKeyFieldNames(input: string): string[] {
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

    // convert the ViewInfoColumns array into wijmo flex grid columns array
    //get flexGridColumns(): Array<wjGrid.Column> {
    //    const viewInfo = this;
    //    const viewColumns = viewInfo.columns;
    //    const columns = new Array<wjGrid.Column>();
    //    let ix: number;

    //    if (this.showDebugColumns) {
    //        const debugColumns = this.getDebugColumns();

    //        for (ix = 0; ix < debugColumns.length; ++ix) {
    //            const col = new wjGrid.Column();
    //            const viewCol = debugColumns[ix];
    //            viewCol.loadFlexGridColumn(col);
    //            columns.push(col);
    //        }
    //    }

    //    for (ix = 0; ix < viewColumns.length; ++ix) {
    //        const col = new wjGrid.Column();
    //        const viewCol = viewColumns[ix];
    //        viewCol.loadFlexGridColumn(col);

    //        columns.push(col);
    //    }

    //    return columns;
    //}

    // We have (at least) three collections of objects that maybe manipulated via UI (sorts, columns, conditions).
    // This is general routine to manipulate a collection.  It does not do any businiss logic (like each column must have a unique field name)
    public insertCollectionItem(collection: any[], item: any, index: number): boolean {
        let ix: number;

        if (index < 0 || index > collection.length)
            return false;

        for (ix = collection.length; ix > index; --ix) {
            collection[ix] = collection[ix - 1];
        }

        collection[index] = item;

        return true;
    }

    // We have (at least) three collections of objects that maybe manipulated via UI (sorts, columns, conditions).
    // This is general routine to manipulate a collection
    public removeCollectionItem(collection: any[], index: number): boolean {
        let ix: number;

        if (index < 0 || index >= collection.length)
            return false;

        for (ix = index; ix < collection.length; ++ix) {
            collection[ix] = collection[ix + 1];
        }

        collection.pop();

        return true;
    }

    // We have (at least) three collections of objects that maybe manipulated via UI (sorts, columns, conditions).
    // This is general routine to manipulate a collection
    public moveCollectionItem(collection: any[], indexFrom: number, indexTo: number): boolean {
        if (indexFrom < 0 || indexFrom >= collection.length)
            return false;

        if (indexTo < 0 || indexTo >= collection.length)
            return false;

        const item = collection[indexFrom];
        this.removeCollectionItem(collection, indexFrom);
        this.insertCollectionItem(collection, item, indexTo);

        return true;
    }

    // column
    public insertColumn(column: ViewColumn, index: number): boolean {
        column.viewInfo = this;
        return this.insertCollectionItem(this.columns, column, index);
    }

    public removeColumn(index: number): boolean {
        return this.removeCollectionItem(this.columns, index);
    }

    public moveColumn(indexFrom: number, indexTo: number): boolean {
        return this.moveCollectionItem(this.columns, indexFrom, indexTo);
    }

    // sort
    public insertSortInfo(sort: ViewSortInfo, index: number): boolean {
        sort.viewInfo = this;
        return this.insertCollectionItem(this.sorts, sort, index);
    }

    public removeSortInfo(index: number): boolean {
        return this.removeCollectionItem(this.sorts, index);
    }

    public moveSortInfo(indexFrom: number, indexTo: number): boolean {
        return this.moveCollectionItem(this.sorts, indexFrom, indexTo);
    }

    // cond
    public insertConditionInfo(cond: ViewConditionInfo, index: number): boolean {
        cond.viewInfo = this;
        return this.insertCollectionItem(this.conditions, cond, index);
    }

    public removeConditionInfo(index: number): boolean {
        return this.removeCollectionItem(this.conditions, index);
    }

    public moveConditionInfo(indexFrom: number, indexTo: number): boolean {
        return this.moveCollectionItem(this.conditions, indexFrom, indexTo);
    }

    /*
     * Converts the view into a dto representation.
     */
    public toDto(): ViewInfoDto {
        return {
            id: this.id,
            name: this.name,
            type: this.viewRecTypeId,
            value: JSON.stringify(this.jsonAble())
        }
    }

    public static fromJsonString(json: string): ViewInfo {
        let parsed = JSON.parse(json);

        let view = parsed.view;

        if (view == undefined) {
            view = parsed;
        }

        const descriptionOrNameFieldName = view.descriptionOrNameFieldName;
        const viewRecTypeId = view.viewRecTypeId;
        const viewCols: ViewColumn[] = new Array<ViewColumn>();
        const viewSorts: ViewSortInfo[] = new Array<ViewSortInfo>();
        const viewConds: ViewConditionInfo[] = new Array<ViewConditionInfo>();
        let ii: number;

        for (ii = 0; ii < view.columns.length; ++ii) {
            const jsonCol = view.columns[ii];
            let fieldName = jsonCol.fieldName.replace(" ", ""); // make sure there are no stray spaces in the fieldName
            let viewCol: ViewColumn = new ViewColumn(
                fieldName,
                jsonCol.dataType,
                jsonCol.fieldDisplayName,
                jsonCol.width,
                jsonCol.align,
                jsonCol.format);

            // some less common columns...
            viewCol.hidden = (jsonCol.hidden == true);
            viewCol.locked = (jsonCol.locked == true);
            viewCol.nonEditable = (jsonCol.nonEditable == true);
            viewCol.isReadOnly = (jsonCol.isReadOnly == true);

            viewCols[ii] = viewCol;
        }

        for (ii = 0; ii < view.sorts.length; ++ii) {
            const jsonSort = view.sorts[ii];
            const fieldName = jsonSort.fieldName.replace(" ", "");
            const groupHeadDescripOrName: GroupOverrideDescripOrName = jsonSort.groupHeadDescripOrName;
            const groupTailDescripOrName: GroupOverrideDescripOrName = jsonSort.groupTailDescripOrName;
            const groupHeadOverrides: GroupOverride[] = jsonSort.groupHeadOverrides;
            const groupTailOverrides: GroupOverride[] = jsonSort.groupTailOverrides;
            const grouping = jsonSort.grouping;

            let dataType = jsonSort.dataType;

            const viewSort: ViewSortInfo = new ViewSortInfo(viewRecTypeId, fieldName, dataType, grouping, groupHeadDescripOrName, groupHeadOverrides, groupTailDescripOrName, groupTailOverrides);

            viewSort.separators = jsonSort.separators;
            viewSort.descending = jsonSort.descending;

            viewSorts[ii] = viewSort;
        }

        let grandTotalRow: GrandTotalRowInfo | undefined;
        if (view.grandTotalRow) {
            let displayInColumn = view.grandTotalRow.displayInColumn.replace(" ", " ");
            grandTotalRow = new GrandTotalRowInfo(view.grandTotalRow.showGrandTotal, displayInColumn, view.grandTotalRow.displayAs, view.grandTotalRow.displayAsIsCurlyKeys, view.grandTotalRow.showAsFirstRow);
        }
        const viewInfo = new ViewInfo(viewRecTypeId, view.name, descriptionOrNameFieldName, grandTotalRow, viewCols, viewSorts, viewConds);

        if (view.freezeColumnsFieldName) {
            // TODO: solve IE problem display in frozen column cell values
            //viewInfo.freezeColumnsFieldName = view.freezeColumnsFieldName;
        }

        if (view.viewRecSubTypeCode)
            viewInfo.viewRecSubTypeCode = view.viewRecSubTypeCode;

        viewInfo.id = view.id;
        return viewInfo;
    }
}



