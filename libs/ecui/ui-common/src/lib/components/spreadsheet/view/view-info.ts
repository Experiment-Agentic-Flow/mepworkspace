import { DataType, DataEntryMode, FieldValueGetter, SortInfo, SortCompareMode, FieldUtils, ColumnInfo, ConditionInfo, ConditionCriteria, FieldPath, ValueToText, FormatParse } from "@hcworkspace/ecui/utils-common";
import { ViewRec, ViewGroupRec, ViewRecGroupType } from './view-rec'
import cloneDeep from "lodash/cloneDeep";

// ViewInfo is like a WInEst Filter

// declare const require: any;
// const cloneDeep = require("lodash.clonedeep");

// something like a WinEst fieldinfo+spreadcol
export class ViewColumnInfo implements ColumnInfo {
    static constraints = {
        label: { minLength: 0, maxLength: 100 }
    };

    fieldName: string;
    fieldDisplayName: string; // could always look this up, but makes sense to do that one and store
    label = "";
    dataType: DataType;
    align = "left";
    width: number;
    format = "";
    //wordWrap: boolean = false; //this is incredibly expensive for a grid to do whe the number of rows gets large.  Removing for now.
    minLengthOrValue: number | undefined; // for string field length or number field value
    maxLengthOrValue: number | undefined; // for string field length or number field value
    readOnly: boolean;
    hideRightGridline: boolean;
    hideRightGridlineInColumnHeader: boolean;
    nonEditable: boolean; // is this column typeable into, based on the data
    hidden: boolean;
    visible: boolean;
    dataEntryMode: DataEntryMode;
    displayAsIcon: boolean;
    valueToTextMap: [{ value: string | number | boolean, text: string }]; // see FieldInfo class for meore detail
    locked: boolean; // has the user locked out editing, even though the data type allows it.  This a so a particulatr view can be made that certain columns that are normally editble be not editable
    //textColor: string; // option override of text color
    //backgroundColor: string;  // option override of background color
    //forEachType: number; // used to generate multiple columns

    // better to not have this
    // viewInfo: ViewInfo; // wire this up when column is added to a viewInfo

    constructor(
        fieldName: string,
        fieldDisplayName: string,
        dataType: DataType,
        width: any = 60,
        align: string = "left",
        format?: string,
        readOnly: boolean = false) {
        this.label = fieldDisplayName; //initially
        this.dataType = dataType;
        this.fieldDisplayName = fieldDisplayName;
        this.fieldName = fieldName;
        this.width = width;
        this.align = align;
        this.readOnly = readOnly;
        this.format = format ? format : "";
        this.hidden = false;
        this.nonEditable = false;
        this.locked = false;
        this.hideRightGridline = false;
        this.hideRightGridlineInColumnHeader = false;
        this.visible = true;
        this.dataEntryMode = DataEntryMode.TextInput;
    }
    /* TODO: Uncomment if needed
    toDto(): object
    {
        const dto: any = {};
        dto.fieldName = this.fieldName;
        dto.fieldDisplayName = this.fieldDisplayName;
        dto.dataType = this.dataType;
        dto.width = this.width;
        dto.align = this.align;
        dto.format = this.format;
        dto.hidden = this.hidden;
        dto.readOnly = this.readOnly;
        dto.nonEditable = this.nonEditable;
        dto.locked = this.locked;
        dto.hideRightGridline = this.hideRightGridline;
        dto.hideRightGridlineInColumnHeader = this.hideRightGridlineInColumnHeader;
        dto.dataEntryMode = this.dataEntryMode;

        return dto;
    }

    fromDto(dto: any)
    {
        this.fieldName = dto.fieldName || "";
        this.fieldDisplayName = dto.fieldDisplayName || "";
        this.dataType = dto.dataType || DataType.String;
        this.align = dto.align || "left";
        this.format = dto.format || "";
        this.hidden = dto.hidden || false;
        this.nonEditable = dto.nonEditable || false;
        this.locked = dto.locked || false;
        this.readOnly = dto.readOnly || false;
        this.dataEntryMode = dto.dataEntryMode ||DataEntryMode.None;
        this.hideRightGridline = dto.hideRightGridline || false;
        this.hideRightGridlineInColumnHeader = dto.hideRightGridlineInColumnHeader || false;
    }*/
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
    /* TODO: Uncomment if needed
    toDto(): object
    {
        const dto: any = {};
        dto.showGrandTotal = this.showGrandTotal;
        dto.showAsFirstRow = this.showAsFirstRow;
        dto.displayInColumn = this.displayInColumn;
        dto.displayAs = this.displayAs;
        dto.displayAsIsCurlyKeys = this.displayAsIsCurlyKeys;

        return dto;
    }

    fromDto(dto: any)
    {
        this.showGrandTotal = dto.showGrandTotal || false;
        this.showAsFirstRow = dto.showAsFirstRow || false;
        this.displayInColumn = dto.displayInColumn || "";
        this.displayAs = dto.displayAs || "";
        this.displayAsIsCurlyKeys = dto.displayAsIsCurlyKeys || "";
    }*/

    // Dan: Please revise logic due to issues below:
    // 1. Why does it use displayAs twice?
    // 2. The 1st use leave undefined/null to 2nd, causing bug to resolveFieldNameCurlyKeys
    getRowText(viewRec: ViewRec, valueGetter: FieldValueGetter): string {
        if (this.displayAs)
            return "Grand Total"; // TODO pull from preferences?

        if (this.displayAsIsCurlyKeys)
            return FieldUtils.resolveFieldNameCurlyKeys(viewRec, valueGetter, this.displayAs, DataType.String).toString();

        /*if (this.displayAs)
            return "";*/

        return this.displayAs;
    }
}

export class GroupOverrideUtils {
    static getOverrideFieldName(viewRec: ViewGroupRec, fieldName: string, sorts: ViewSortInfo[]): any {
        const groupType = viewRec.groupType;
        let groupOverrides: GroupOverride[] | undefined;
        let value = fieldName;

        if (sorts) {
            if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading) {
                groupOverrides = sorts[viewRec.level].groupHeadOverrides;
            } else if (groupType === ViewRecGroupType.TailTotal) {
                groupOverrides = sorts[viewRec.level].groupTailOverrides;
            }
        }

        // This also checks null besides undefined
        if (groupOverrides) {
            for (const entry of groupOverrides) {
                if (entry.fieldNameOfColumn === fieldName) {
                    value = entry.overrideFieldName;
                    break;
                }
            }
        }
        return value;
    }
}

export class GroupOverride {
    constructor(public fieldNameOfColumn: string, public dataType: DataType, public overrideFieldName: string) {
    }
}

export class GroupOverrideDescripOrName {
    display: string; // curlykeys string
    displayUnassigned: string; // curlykeys string
    fieldNameTestUnassigned: string;
    truthyValueMeansUnassigned: boolean;
    //testUnassigned: (value: any) => boolean;
    dataTypeMap: { [fieldName: string]: DataType };

    constructor(public fieldNameOfColumn: string, public dataType: DataType, display: string, displayUnassigned: string, fieldNameTestUnassigned: string, truthyValueMeansUnassigned?: boolean, dataTypeMap?: { [fieldName: string]: DataType }) {
        this.display = display;
        this.displayUnassigned = displayUnassigned;
        this.fieldNameTestUnassigned = fieldNameTestUnassigned;
        this.truthyValueMeansUnassigned = (truthyValueMeansUnassigned != true); // in case we get an undefined input, ensure it is boolean
        this.dataTypeMap = dataTypeMap;
    }

    // defaultUnassignedTest(value: any): boolean {
    //   return value == undefined;
    //}
}

// something like a WinEst sort
export class ViewSortInfo implements SortInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    descending = false;
    compareMode: SortCompareMode = SortCompareMode.Normal;
    separators = 0;
    grouping: GroupMode = GroupMode.None;
    groupHeadOverrides: GroupOverride[] | undefined;
    groupTailOverrides: GroupOverride[] | undefined;
    groupHeadDescripOrName: GroupOverrideDescripOrName | undefined;
    groupTailDescripOrName: GroupOverrideDescripOrName | undefined;

    recTypeId = ""; // TODO: a way of detecting that a ViewInfo is approproate to display records of a particular type

    // better to not have this
    //viewInfo: ViewInfo; // wire this up when sort is added to a viewInfo

    constructor(recTypeId: string, fieldName: string, fieldDisplayName: string, dataType: DataType, grouping: GroupMode = GroupMode.None, groupHeadDescripOrName?: GroupOverrideDescripOrName, groupHeadOverrides?: GroupOverride[], groupTailDescripOrName?: GroupOverrideDescripOrName, groupTailOverrides?: GroupOverride[]) {
        this.recTypeId = recTypeId;
        this.dataType = dataType;
        this.fieldName = fieldName;
        this.fieldDisplayName = fieldDisplayName;
        this.grouping = grouping;
        this.groupHeadDescripOrName = groupHeadDescripOrName;
        this.groupTailDescripOrName = groupTailDescripOrName;
        this.groupHeadOverrides = groupHeadOverrides;
        this.groupTailOverrides = groupTailOverrides;
    }

    static sortsMatch(sort1: ViewSortInfo, sort2: ViewSortInfo): boolean{
        if (sort1.fieldName !== sort2.fieldName)
            return false;

        if (sort1.descending !== sort2.descending)
            return false;
        if (sort1.dataType !== sort2.dataType)
            return false;
        if (sort1.separators !== sort2.separators)
            return false;

        if (sort1.grouping !== sort2.grouping)
            return false;

        if (sort1.compareMode !== sort2.compareMode)
            return false;

        return true;
    }
    /* TODO: Uncomment if needed
    toDto(): object
    {
        const dto: any = {};
        dto.fieldName = this.fieldName;
        dto.fieldDisplayName = this.fieldDisplayName;
        dto.dataType = this.dataType;
        dto.grouping = this.grouping;
        // TODO: more

        return dto;
    }

    fromDto(dto: any)
    {
        this.fieldName = dto.fieldName || "";
        this.fieldDisplayName = dto.fieldDisplayName || "";
        this.dataType = dto.dataType || DataType.String;
        this.grouping = dto.grouping || GroupMode.None;
        // TODO: more
    }*/
}
/*
export enum SetOfValuesSourceTypes {
    // Others (default)
    Estimate,
    // fieldName contains unit (case insensitive)
    Unit,
    // fieldName likes wbsItemsByCode.UniFormat_3#UniFormat.code
    Wbs
}
*/
/*
export class FilterByValue {
    constructor(public id: string, public checked: boolean = true) {}
}
export class FilterByUnit extends FilterByValue {
    constructor(id: string, public unit: string) {
        super(id);
    }
}
export class FilterByWbs extends FilterByValue {
    constructor(id: string, public codeOrName: string) {
        super(id);
    }
}
*/
// something like a WinEst condition member
// TODO: implement this class
export class ViewConditionInfo implements ConditionInfo {
    fieldName: string;
    fieldDisplayName: string;
    dataType: DataType;
    criteria: ConditionCriteria;
    matchCase: boolean; // for string data
    // These 2 values may be estimate specific and may result in empty filtering result when switching estimates
    // TODO: Make them typed? For now, users will have to learn quickly from their mistake
    value: any;
    value2: any;
    compareToOtherFieldName: string;
    booleanOr: boolean;
    not: boolean;

    hidden: boolean; // this is a condition that is not visible to the user in the UI
    readOnly: boolean; // this is a condition that the user cannot change or remove

    recTypeId: string;

    // As discussed on 2020/10/15, data sources for filter by values are system WBSes, system units table, and estimate's
    // For the first two, their data, possibly pairs of ID/unit or ID/Code/Name, need saving in the view, provided maxing out stack during clone
    // but the other is saved since it's estimate-specific
    // What it may have:
    // Estimate: {...ViewRec (EI), checked}
    // Unit: {id, unit, checked}; can't just store unit IDs since matchValue is on unit
    // WBS: {id, code/name, checked} from WBSes of given WBS type such as UniFormat_3
    setOfValues: (string | number | boolean | Date)[] = [];
    //setOfValuesSourceType: SetOfValuesSourceTypes = SetOfValuesSourceTypes.Estimate;

    // better to not have this
    //viewInfo: ViewInfo; // wire this up when condition is added to a viewInfo

    constructor(recTypeId: string, fieldName: string, fieldDisplayName: string, dataType: DataType, criteria: ConditionCriteria = ConditionCriteria.IsAssigned, value?:any, value2?:any) {
        this.recTypeId = recTypeId;
        this.fieldName = fieldName;
        this.fieldDisplayName = fieldDisplayName;
        this.criteria = criteria;
        this.value = value;
        this.value2 = value2;
        this.matchCase = false;
        this.compareToOtherFieldName = "";
        this.booleanOr = true;
        this.not = false;
        this.dataType = dataType;
    }
    /* TODO: Uncomment if needed
    toDto(): object
    {
        const dto: any = {};
        dto.fieldName = this.fieldName;
        dto.fieldDisplayName = this.fieldDisplayName;
        dto.dataType = this.dataType;
        dto.criteria = this.criteria;
        dto.value = this.value;
        dto.matchCase = this.matchCase;
        dto.compareToOtherFieldName = this.compareToOtherFieldName;
        dto.booleanOr = this.booleanOr;
        dto.not = this.not;
        // TODO: more

        return dto;
    }

    fromDto(dto: any)
    {
        this.fieldName = dto.fieldName || "";
        this.fieldDisplayName = dto.fieldDisplayName || "";
        this.dataType = dto.dataType || DataType.String;
        this.criteria = dto.criteria || ConditionCriteria.IsAssigned;
        this.value = dto.value;
        this.matchCase = dto.matchCase|| false;
        this.compareToOtherFieldName = dto.compareToOtherFieldName || "";
        this.booleanOr = dto.booleanOr || false;
        this.not = dto.not || false;
        // TODO: more?
    }*/

    // tslint:disable-next-line:member-ordering
    static conditionsMatch(cond1: ViewConditionInfo, cond2: ViewConditionInfo): boolean {
        if (cond1.fieldName !== cond2.fieldName)
            return false;

        if (cond1.fieldDisplayName !== cond2.fieldDisplayName)
            return false;
        if (cond1.dataType !== cond2.dataType)
            return false;
        if (cond1.criteria !== cond2.criteria)
            return false;

        if (cond1.value !== cond2.value || cond1.value2 !== cond2.value2)
            return false;

        if (cond1.matchCase !== cond2.matchCase)
            return false;

        if (cond1.compareToOtherFieldName !== cond2.compareToOtherFieldName)
            return false;

        if (cond1.booleanOr !== cond2.booleanOr)
            return false;

        if (cond1.not !== cond2.not)
            return false;

        return true;
    }

    // Called by ECH only
    toString(isFirstCond: boolean, translation: { translate: (key: string) => string} ): string{
        let valueTextMap: ValueToText[] = [
          {value: ConditionCriteria.GreaterThan, text: "FTT_Greater"},
          {value: ConditionCriteria.LessThan, text: "FTT_Less"},
          {value: ConditionCriteria.GreaterThanOrEqualTo, text: "FTT_GreaterEqual"},
          {value: ConditionCriteria.LessThanOrEqualTo, text: "FTT_LessEqual"},
          {value: ConditionCriteria.EqualTo, text: "FTT_Equal"},
          {value: ConditionCriteria.NotEqualTo, text: "FTT_NotEqual"},
          {value: ConditionCriteria.Contains, text: "FTT_Contain"},
          {value: ConditionCriteria.BeginsWith, text: "FTT_StartWith"},
          {value: ConditionCriteria.EndsWith, text: "FTT_EndWith"},
          {value: ConditionCriteria.Between, text: "FTT_Between"},
          {value: ConditionCriteria.None, text: "FTT_None"},
        ];
        let key = "";
        let text = isFirstCond ? "" : (this.booleanOr ? " OR " : " AND ");

        if (this.criteria == ConditionCriteria.Contains && this.not)
            key = "FTT_NotContain";
        else if (this.criteria == ConditionCriteria.Between && this.not)
            key = "FTT_NotBetween";
        else if (this.criteria == ConditionCriteria.IsAssigned && ! this.not)
            key = "FTT_NotEmpty";
        else if (this.criteria == ConditionCriteria.IsAssigned && this.not)
            key = "FTT_Empty";
        else if (this.criteria == ConditionCriteria.EqualTo && this.value === false)
            key = "FTT_IsFalse";
        else if (this.criteria == ConditionCriteria.EqualTo && this.value === true)
            key = "FTT_IsTrue";
        else 
            key = ValueToText.lookupValueText(valueTextMap, this.criteria);

        if (key && translation) {
            // format could be: "[[fieldName]] is between [[value]] and [[value2]]"
            let format = translation.translate("filterToText." + key);
            // Have to set format for Number and fix string Date
            const formatString = this.dataType === DataType.Number? 'V8:S+:Z+' : (this.dataType === DataType.Date? 'D3:T2' : '');
            if (this.dataType === DataType.Date && typeof this.value === 'string') {
                this.value = new Date(this.value);
            }
            let value = FormatParse.getFormattedValueText(this.value, formatString);

            if (this.criteria == ConditionCriteria.None) {
                value = '';
                if (this.setOfValues.length > 0) {
                    for (let i = 0; i < this.setOfValues.length; i++) {
                        if (i > 0) value += ", ";
                        value += this.setOfValues[i];
                    }
                } else if (translation) {
                    value = translation.translate('emptyArray');
                }
            }
            text += format.replace("[[fieldName]]", this.fieldDisplayName);
            text = text.replace("[[value]]", this.dataType == DataType.String ? '"' + value + "'" : value);
            if (this.value2 !== undefined) {
                let value2 = FormatParse.getFormattedValueText(this.value2, "");
                text = text.replace("[[value2]]", this.dataType == DataType.String ? '"' + value2 + "'" : value2);
            }
        }

        return text;
    }
/*
    // Add ViewRec to setOfValues
    addValue(viewRec: ViewRec, checks: Array<[string, boolean]>) {
        if (this.setOfValuesSourceType !== SetOfValuesSourceTypes.Estimate) return;

        let value = this.setOfValues.firstOrDefault(sv => sv.id === viewRec.id);
        if (value) return;

        // Use spread operator to "extend" ViewRec w/ new prop
        value = {...viewRec, checked: true};
        this.setOfValues.push(value);

        // Restore checked from backup if found
        if (checks) {
            const check = checks.firstOrDefault(ch => ch[0] === value.id);
            if (check) value.checked = check[1];
        }
    }

    backupValues(checkCondValues: {[fieldName: string]:[string, boolean][]}) {
        if (this.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate) {
            let checks: [string, boolean][] = [];
            this.setOfValues.forEach(sv => checks.push([sv.id, sv.checked]));
            checkCondValues[this.fieldName] = checks;
        }
    }

    removeValues(ids: string[]) {
        if (this.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate) {
            ids.forEach(id => {
                const val = this.setOfValues.firstOrDefault(sv => sv.id === id);
                if (val) this.setOfValues.remove(val);
            });
        }
    }

    matchValue(value: any): boolean {
        switch (this.setOfValuesSourceType)
        {
            case SetOfValuesSourceTypes.Estimate:
                const vr = this.setOfValues.firstOrDefault(sv => sv.id === value.id);
                return vr? vr.checked : false;
            case SetOfValuesSourceTypes.Unit:
                const uvalue = FieldPath.getValueFromPropertyPath(value, this.fieldName);
                const uv = this.setOfValues.firstOrDefault(sv => sv.unit === uvalue);
                return uv? uv.checked : false;
            default:
                if (this.setOfValues) {
                    const wbses = value.wbsItems.getAll();
                    for (let sv of this.setOfValues) {
                        const wbs = wbses.firstOrDefault((wi: any) => wi.id === sv.id);
                        if (wbs && !sv.checked) return false;
                    }
                }
                return true;
        }
    }

    resetValues(emptyArray: boolean) {
        if (this.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate)
            this.setOfValues = emptyArray? [] : undefined;
    }
*/
/*
    checkAndFixSetOfValuesSourceType(): boolean {
        if (this.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate && this.fieldName) {
            if (this.fieldName.startsWith(ViewConditionInfo.wbsItemsByCode)) {
                this.setOfValuesSourceType = SetOfValuesSourceTypes.Wbs;
                return true;
            } else if (this.fieldName.toLocaleLowerCase().indexOf('unit') !== -1) {
                this.setOfValuesSourceType = SetOfValuesSourceTypes.Unit;
                return true;
            }
        }
        return false;
    }
*/
   //static readonly wbsItemsByCode = "wbsItemsByCode";
}

export enum ViewInfoKeys {
    Takeoff = "Takeoff",
    TotalsPage = "TotalsPage",
    WbsItems = "WbsItems",
    ItemTotalsByWbs = "ItemTotalsByWbs"
}

export enum ViewInfoOperations {
    // View operations
    Default = "default",
    Rename = "rename",
    Save = "save",
    SaveAs = "saveAs",
    //EditColumnFormat = "columnFormat",
    //EditColumnLabel = "columnLabel"
}

export enum xViewInfoType {
    None = 0,
    User = 1,
    Company = 1,
    Project = 2,
    TrimbleSupplied = 3 // what Mala is calling a "TWINE view"
}

export enum ViewInfoType {
    None = "None",
    User = "User",
    Company = "Company",
    Project = "Project",
    TrimbleSupplied = "TrimbleSupplied" // what Mala is calling a "TWINE view"
}

export class ViewOperationData {
    constructor(public operation: string) {}
    // Original view; Rename may change its name
    view: ViewInfo;
    // New view; mainly for Duplicate and SaveAs
    clone: ViewInfo;
}

// something like a WinEst filter
export class ViewInfo {
    static constraints = {
        name: { minLength: 1, maxLength: 100 }
    };

    // Since TWINE views aren't stored in DB, their ids will be generated on the fly and different across sessions.
    // This makes it impossible to find default TWINE view after reading its id, hence just use their English names as ids.
    // But User views will use Guid as id though.
    id: string;

    version: string;

    name: string;
    key: string; // way to identify certain kinds of views that we want to be able to find independent of the name
    type: ViewInfoType;
    // Stores project ID for Project type
    group: string;  // possible way for customer to organize into sets of views?  Could used a dotted or slash paths to for a hierarchy?
    readOnly: boolean;
    createdBy: string;
    createdDate: string;
    lastmodifiedDate: string;
    sortsNotUserChangeable: boolean;      // Takeoff View will set this to true
    columnsNotUserChangeable: boolean;    // probably won't provide a UI for this initially, but we should respect it in the code
    conditionsNotUserChangeable: boolean; // Takeoff View will set this to true

    columns: Array<ViewColumnInfo>;
    sorts: Array<ViewSortInfo>;
    conditions: Array<ViewConditionInfo>;
    grandTotalRowInfo: GrandTotalRowInfo | undefined;
    //showDebugColumns: boolean;
    //debugColumnNames: string[];
    freezeColumnsFieldName: string;
    changedByUser = false;  // the user changed this view info in some way (added a column, change a column format, etc)
    descriptionOrNameFieldName: string; // This is whatever the user decides.  It is the field that gets indented for nested sorts, also the field where "Grand Total" goes on grand total rows
    viewRecTypeId: string;
    //viewRecSubTypeCode: string; // just an idea for differntiating filter types further, so for a WbsItem filter, you could specify the WbsType.code
    defaultNumberFormat: string;

    constructor(
        viewRecTypeId?: string,
        name?: string,
        descriptionOrNameFieldName?: string,
        grandTotalRowInfo?: GrandTotalRowInfo,
        columns?: ViewColumnInfo[],
        sorts?: ViewSortInfo[],
        conditions?: ViewConditionInfo[]) {

        this.viewRecTypeId = viewRecTypeId ? viewRecTypeId : "";
        this.name = name ? name : "";
        this.columns = columns ? columns : [];
        this.sorts = sorts ? sorts : [];
        this.conditions = conditions ? conditions : [];
        this.descriptionOrNameFieldName = descriptionOrNameFieldName ? descriptionOrNameFieldName : "";
        this.grandTotalRowInfo = grandTotalRowInfo;

        this.defaultNumberFormat = "V8";  // when we don't have a format to use, fall back on this.  Note that if using any local-specific formatting on columns, need to change this too

        if ( ! this.descriptionOrNameFieldName)
            this.descriptionOrNameFieldName = "description";

        this.grandTotalRowInfo = grandTotalRowInfo;
    }

    static sortsMatch(sorts1: ViewSortInfo[], sorts2: ViewSortInfo[]): boolean {
        if (sorts1.length !== sorts2.length)
            return false;

        for (let ix = 0; ix < sorts1.length; ++ix) {
            if (!ViewSortInfo.sortsMatch(sorts1[ix], sorts2[ix]))
                return false;
        }

        return true;
    }

    static conditionsMatch(conditions1: ViewConditionInfo[], conditions2: ViewConditionInfo[]): boolean {
        if (conditions1.length !== conditions2.length)
            return false;

        for (let ix = 0; ix < conditions1.length; ++ix) {
            if (!ViewConditionInfo.conditionsMatch(conditions1[ix], conditions2[ix]))
                return false;
        }

        return true;
    }

    static create(type: ViewInfoType, name: string, id: string, key = undefined): ViewInfo {
        const vi = new ViewInfo();
        vi.type = type;
        vi.name = name;
        vi.id = id;
        if (key)
          vi.key = key;
          
        return vi;
    }

    static deepClone(view: ViewInfo): ViewInfo {
        // Deep copy from DTO, then shallow copy to clone
        const clone = new ViewInfo();
        Object.assign(clone, cloneDeep(view));

        // lodash cloneDeep may loose type info for child objects, esp. arrays, so restore them w/ shallow copy
        if (clone.columns.length) {
            const tmp1: ViewColumnInfo[] = [];

            clone.columns.forEach(t1 => {
                const c1 = new ViewColumnInfo(t1.fieldName, t1.fieldDisplayName, t1.dataType);
                Object.assign(c1, t1);
                tmp1.push(c1);
            });

            clone.columns = tmp1;
        }

        if (clone.sorts.length) {
            const tmp2: ViewSortInfo[] = [];

            clone.sorts.forEach(t2 => {
                const c2 = new ViewSortInfo(t2.recTypeId, t2.fieldName, t2.fieldDisplayName, t2.dataType);
                Object.assign(c2, t2);
                tmp2.push(c2);
            });

            clone.sorts = tmp2;
        }

        if (clone.conditions.length) {
            const tmp3: ViewConditionInfo[] = [];

            clone.conditions.forEach(t3 => {
                const c3 = new ViewConditionInfo(t3.recTypeId, t3.fieldName, t3.fieldDisplayName, t3.dataType);
                Object.assign(c3, t3);
                // fix broken conditions
                if (c3.setOfValues === undefined)
                    c3.setOfValues = [];
                if (c3["setOfValuesSourceType"])
                    delete c3["setOfValuesSourceType"];

                tmp3.push(c3);
            });

            clone.conditions = tmp3;
        }

        if (clone.grandTotalRowInfo) {
            const totalRow = new GrandTotalRowInfo(false, "", "");
            Object.assign(totalRow, clone.grandTotalRowInfo);
            clone.grandTotalRowInfo = totalRow;
        }

        return clone;
    }

    static deepCloneNoTransient(view: ViewInfo): ViewInfo {
        const backup: {[fieldName: string]: any} = {};
/*
        if (view.conditions) {
            view.conditions.forEach(vci => {
                // TODO: Upgrade setOfValuesSourceType
                if (true) {//vci.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate) {
                    backup[vci.fieldName] = vci.setOfValues;
                    vci.setOfValues = undefined;
                }
            });
        }
*/
        const clone = ViewInfo.deepClone(view);

/*
        if (view.conditions) {
            view.conditions.forEach(vci => {
                if (true) {//vci.setOfValuesSourceType === SetOfValuesSourceTypes.Estimate) {
                    vci.setOfValues = backup[vci.fieldName];
                }
            });
        }
*/
        return clone;
    }

    /* TODO: Uncomment if needed
    toDto(): object
    {
        const dto: any = {};
        dto.name = this.name;
        dto.type = this.type;
        dto.group = this.group;
        dto.readOnly = this.readOnly;
        dto.createdBy = this.createdBy;
        dto.createdDate = this.createdDate;
        dto.freezeColumnsFieldName = this.freezeColumnsFieldName;
        dto.descriptionOrNameFieldName = this.descriptionOrNameFieldName;
        dto.defaultNumberFormat = this.defaultNumberFormat;
        // TODO: more?

        const columns: object[] = [];
        this.columns.forEach(column => columns.push(column.toDto()));
        dto[FieldPath.nameof<ViewInfo>("columns")] = columns;

        const sorts: object[] = [];
        this.sorts.forEach(sort => sorts.push(sort.toDto()));
        dto[FieldPath.nameof<ViewInfo>("sorts")] = sorts;

        const conditions: object[] = [];
        this.conditions.forEach(condition => conditions.push(condition.toDto()));
        dto[FieldPath.nameof<ViewInfo>("conditions")] = conditions;

        dto[FieldPath.nameof<ViewInfo>("grandTotalRowInfo")] = this.grandTotalRowInfo ? this.grandTotalRowInfo.toDto() : {};


        return dto;
    }

    fromDto(dto: any)
    {
        this.name = dto.name || "";
        this.group = dto.group || "";
        this.type = dto.type || ViewInfoType.None;
        this.createdDate = dto.createdDate || "";
        this.createdDate = dto.value;
        this.readOnly = dto.readOnly|| false;
        this.createdBy = dto.createdBy || "";
        this.freezeColumnsFieldName = dto.freezeColumnsFieldName || "";
        this.descriptionOrNameFieldName = dto.descriptionOrNameFieldName || "";
        this.defaultNumberFormat = dto.defaultNumberFormat || "";
        // TODO: more?

        this.columns = [];

        if (dto.columns && dto.columns.length) {
            dto.columns.forEach(columnDto => {
                const column = new ViewColumnInfo("", "", DataType.String);
                column.fromDto(columnDto)
                this.columns.push(column);
            });
        }

        this.sorts = [];

        if (dto.sorts && dto.sorts.length) {
            dto.sorts.forEach(sortDto => {
                const sort = new ViewSortInfo("", "", "", DataType.String);
                sort.fromDto(sortDto)
                this.sorts.push(sort);
            });
        }

        this.conditions = [];

        if (dto.conditions && dto.conditions.length) {
            dto.conditions.forEach(conditionDto => {
                const condition = new ViewConditionInfo("", "", "", DataType.String);
                condition.fromDto(conditionDto)
                this.conditions.push(condition);
            });
        }

        if (dto.grandTotalRowInfo) {
            this.grandTotalRowInfo = new GrandTotalRowInfo(false, "", "");
            this.grandTotalRowInfo.fromDto(dto.grandTotalRowInfo);
        }
    }*/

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

        for (const sort of this.sorts) {
            if (sort.grouping !== GroupMode.None)
                groupCount++;
        }

        return groupCount;
    }

    get hasGrouping() {
        return this.numberOfGroups > 0;
    }

    private isInRange(index: number, arr: any[]): boolean {
        return index >= 0 && index < arr.length;
    }

    private isInRangeToInsert(index: number, arr: any[]): boolean {
        return index >= 0 && index <= arr.length;
    }

    // We have (at least) three collections of objects that maybe manipulated via UI (sorts, columns, conditions).
    // This is general routine to manipulate a collection.  It does not do any businiss logic (like each column must have a unique field name)
    private insertCollectionItem(collection: (ViewColumnInfo | ViewSortInfo | ViewConditionInfo)[], item: any, index: number): boolean {
        let success = false;
        if (this.isInRangeToInsert(index, collection)) {
            success = true;
            for (let ix = collection.length; ix > index; --ix) {
                collection[ix] = collection[ix - 1];
            }
            collection[index] = item;
        }
        return success;
    }

    // We have (at least) three collections of objects that maybe manipulated via UI (sorts, columns, conditions).
    // This is general routine to manipulate a collection
    private removeCollectionItem(collection: (ViewColumnInfo | ViewSortInfo | ViewConditionInfo)[], index: number): boolean {
        let success = false;
        if (this.isInRange(index, collection)) {
            success = true;
            for (let ix = index; ix < collection.length; ++ix) {
                collection[ix] = collection[ix + 1];
            }
            collection.pop();
        }
        return success;
    }

    // We have (at least) three collections of objects that maybe manipulated via UI (sorts, columns, conditions).
    // This is general routine to manipulate a collection
    private moveCollectionItem(collection: (ViewColumnInfo | ViewSortInfo | ViewConditionInfo)[], indexFrom: number, indexTo: number): boolean {
        let success = false;
        if (this.isInRange(indexFrom, collection) && this.isInRange(indexTo, collection)) {
            success = true;
            const item = collection[indexFrom];
            this.removeCollectionItem(collection, indexFrom);
            this.insertCollectionItem(collection, item, indexTo);
        }
        return success;
    }

    // column
    public insertColumn(column: ViewColumnInfo, index: number): boolean {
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
        return this.insertCollectionItem(this.conditions, cond, index);
    }

    public removeConditionInfo(index: number): boolean {
        return this.removeCollectionItem(this.conditions, index);
    }

    public moveConditionInfo(indexFrom: number, indexTo: number): boolean {
        return this.moveCollectionItem(this.conditions, indexFrom, indexTo);
    }

    /* Uncomment if needed
    public static fromJsonString(json: string): ViewInfo {
        let parsed = JSON.parse(json);

        let view = parsed.view;

        if (view == undefined) {
            view = parsed;
        }

        const descriptionOrNameFieldName = view.descriptionOrNameFieldName;
        const viewRecTypeId = view.viewRecTypeId;
        const viewCols: ViewColumnInfo[] = new Array<ViewColumnInfo>();
        const viewSorts: ViewSortInfo[] = new Array<ViewSortInfo>();
        const viewConds: ViewConditionInfo[] = new Array<ViewConditionInfo>();
        let ii: number;

        for (ii = 0; ii < view.columns.length; ++ii) {
            const jsonCol = view.columns[ii];
            let fieldName = jsonCol.fieldName.replace(" ", ""); // make sure there are no stray spaces in the fieldName
            let viewCol: ViewColumnInfo = new ViewColumnInfo(
                fieldName,
                jsonCol.fieldDisplayName,
                jsonCol.dataType,
                jsonCol.width,
                jsonCol.align,
                jsonCol.format);

            // some less common columns...
            viewCol.hidden = (jsonCol.hidden == true);
            viewCol.locked = (jsonCol.locked == true);
            viewCol.nonEditable = (jsonCol.nonEditable == true);
            viewCol.readOnly = (jsonCol.readOnly == true);

            viewCols[ii] = viewCol;
        }

        for (ii = 0; ii < view.sorts.length; ++ii) {
            const jsonSort = view.sorts[ii];
            const fieldName = jsonSort.fieldName.replace(" ", "");
            const fieldDisplayName = jsonSort.fieldDisplayName.replace(" ", "");
            const groupHeadDescripOrName: GroupOverrideDescripOrName = jsonSort.groupHeadDescripOrName;
            const groupTailDescripOrName: GroupOverrideDescripOrName = jsonSort.groupTailDescripOrName;
            const groupHeadOverrides: GroupOverride[] = jsonSort.groupHeadOverrides;
            const groupTailOverrides: GroupOverride[] = jsonSort.groupTailOverrides;
            const grouping = jsonSort.grouping;

            let dataType = jsonSort.dataType;

            const viewSort: ViewSortInfo = new ViewSortInfo(viewRecTypeId, fieldName, fieldDisplayName, dataType, grouping, groupHeadDescripOrName, groupHeadOverrides, groupTailDescripOrName, groupTailOverrides);

            viewSort.separators = 0
            if (typeof jsonSort.separators == "boolean")
                viewSort.separators = jsonSort.separators ? 1 : 0;
            else if (typeof jsonSort.separators == "number")
                viewSort.separators = jsonSort.separators > 0 ? jsonSort.separators : 0;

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

        // if (view.viewRecSubTypeCode)
        //     viewInfo.viewRecSubTypeCode = view.viewRecSubTypeCode;

        viewInfo.id = view.id;
        return viewInfo;
    }*/

    // this is from user interation with the grid control, so the changes were made and
    // we just need to apply those changes to the ViewInfo
    /*gridColumnsWereResized(gridColumns: Column[]): void {
        let changed = false;
        for (let ix = 0; ix < gridColumns.length; ++ix) {
            let newWidth = gridColumns[ix].width;
            if (this.columns[ix].width != newWidth) {
                this.columns[ix].width = newWidth;
                changed = true;
            }
        }

        if (changed) {
            this.changedByUser = true;
        }
    }

    // this is from user interation with the grid control, so the changes were made and
    // we just need to apply those changes to the ViewInfo
    gridColumnsWereReordered(gridColumns: ColumnInfo[]) {
        let changed = false;
        let newOrder: ViewColumnInfo[] = [];
        gridColumns.forEach(gridColumn => {
            let match = this.columns.firstOrDefault(c => c.fieldName == gridColumn.fieldName);
            if (match) {
                newOrder.push(match);
            }
        });

        for (let ix = 0; ix < newOrder.length; ++ix) {
            if (this.columns[ix].fieldName != newOrder[ix].fieldName)
                changed = true;
        }

        this.columns = newOrder;

        if (changed) {
            this.changedByUser = true;
        }
    }*/

    findInfosForWbsTypes(wbsTypeCodes: string[]): {
        columns: number[], sorts: string[], conditions: string[]
    } {
        let tokens: string[];
        const infos = {columns: [], sorts: [], conditions: []};

        wbsTypeCodes.forEach(code => {
            for (let i = 0; i < this.columns.length; i++) {
                tokens = this.columns[i].fieldName.split('.');
                if (tokens.length === 3 && code === tokens[1]) {
                    infos.columns.push(i);
                }
            }
            if (this.sorts.length) {
                this.sorts.forEach(sort => {
                    tokens = sort.fieldName.split('.');
                    if (tokens.length === 3 && code === tokens[1]) {
                        infos.sorts.push(sort.fieldName);
                    }
                })
            }
            if (this.conditions.length) {
                this.conditions.forEach(cond => {
                    tokens = cond.fieldName.split('.');
                    if (tokens.length === 3 && code === tokens[1]) {
                        infos.conditions.push(cond.fieldName);
                    }
                })
            }
        });
        return infos;
    }
}

export class ViewSettingsDto {
    DefaultView = ViewInfoKeys.Takeoff;
    UserViews: ViewInfo[] = [];
}
