import { GroupMode, ViewSortInfo, ViewConditionInfo, GrandTotalRowInfo, GroupOverrideDescripOrName } from './ViewInfo'
import { ConditionCriteria } from '../field/ConditionInfo'
import { SortInfo, SortCompare } from '../field/SortInfo'
import { FieldValueSetter, FieldValueGetter } from '../field/FieldInfo'
import { FieldUtils } from '../field/FieldUtils'
import { FieldPath } from '../field/FieldPath'

import { ViewRec, ViewRecGroupType, ViewGroupRec } from './ViewRec'
import { DataType } from '../field/DataType';
import { TwineException } from '../services/TwineException';
import { ViewRow, ViewGroupRow } from './ViewRow';

// ViewTable creates and manages a sorted grouped table of items.  It expects records sent to it to be 
// of type ViewRec.  Once the recs have been added, you can query for a sorted and/or filtered, and/or grouped array of ViewRows 

export class ViewTable {
    //private _viewInfoName: string;
    private _viewRecTypeId: string;
    private _viewRecs: ViewRec[]; // the viewRecs to build a set of rows from
    private _rows: ViewRow[]; // the rows built from the viewRecs based on a viewInfo
    private _groupRowFactory: (params: any, string, optTemplateRec?: ViewRec) => ViewGroupRec;  // need something like this to make things record-agnostic
    private _groupRowFactoryParams: any;
    //private _viewTableOps: ViewTableOps;
    private _viewRecTotals: ViewGroupRec; // if this exists, keep the total of all recs here (setViewRecs() sends in a record to put here for the grid footer row)

    private _orderFieldName: string | undefined;
    private _totalingFieldNames: string[] | undefined;
    private _fieldValueGetter: (rec: object, fieldName: string) => any;
    private _fieldValueSetter: (rec: object, fieldName: string, value) => any;
    private _fieldValueCopier: (rec: object, copyFrom: object, fieldName: string) => any;
    private _objectComparer: (record1: object, record2: object, sortInfos: SortCompare[]) => number;
    private _cloner: (copyTo: object, copyFrom: object) => void;
    private _rowCreatedNotify: (record: object, row: ViewRow) => void;
    private _objectTotalsCompleteNotify: (record: object) => void;
    private _objectTotalsAddSubtractZero: (toRec: object, fromRec: object, operation: number) => void;
    private _orderOverride: (toRec: object, fieldName: string, value: any) => number;

    constructor(viewRecTypeId?: string, items?: ViewRec[], factory?: (id: string, viewRecType: string, optTemplateRec?: ViewRec) => ViewGroupRec, groupRowFactoryParams?: any) {
        
        this._rows = [];
        this._viewRecs = items ? items : new Array<ViewRec>();
        this._viewRecTypeId = viewRecTypeId ? viewRecTypeId : "";
        if (factory)
            this._groupRowFactory = factory;
        if (groupRowFactoryParams)
            this._groupRowFactoryParams = groupRowFactoryParams;

        this.createRows();
    }

    // if you want to specify a default order field, which acts as a final sort, do do here
    public set orderFieldName(value: string | undefined) {
        this._orderFieldName = value;
    }

    // simplest way to request totals, ignored if objectsAddSubtractZeroTotals callback is present
    public set totalingFieldNames(value: string[]) {
        this._totalingFieldNames = value;
    }

    public get totalingFieldNames(): string[] {
        if (this._totalingFieldNames)
            return this._totalingFieldNames;

        return [];
    }

    public set fieldValueGetter(getter: (rec: object, fieldName: string) => any) {
        this._fieldValueGetter = getter;
    }

    public set fieldValueSetter(setter: (rec: object, fieldName: string, value) => any) {
        this._fieldValueSetter = setter;
    }

    public set fieldValueCopier(copier: (rec: object, copyFrom: object, fieldName: string) => any) {
        this._fieldValueCopier = copier;
    }

    public set objectComparer(comparer: (record: ViewRec, toViewRec: ViewRec, sortInfos: SortCompare[]) => number) {
        this._objectComparer = comparer;
    }

    public set objectCloner(cloner: (record: ViewRec, copyFrom: ViewRec) => void) {
        this._cloner = cloner;
    }

    public set rowCreatedNotify(callback: (record: object, row: ViewRow) => void) {
        this._rowCreatedNotify = callback;
    }

   public set orderOverride(callback: (record: object, fieldNme: string, value: any) => number) {
        this._orderOverride = callback;
    }

    // user may have more complex totaling rules than just add up a set of fields.  This let user define how to add, subtrtract, and zero out fields
    // The Operation number is as follow: -1 => subtract totals, 0 => zero out totals, 1 => addTotals
    public set objectTotalsAddSubtractZero(totaller: (toRec: object, fromRec: object, operation: number) => void) {
        this._objectTotalsAddSubtractZero = totaller;
    }

    // when a grouping row is done being totaled, user may want to do some final recalc on the object
    public set objectTotalsCompleteNotify(callback: (record: object) => void) {
        this._objectTotalsCompleteNotify = callback;
    }
    /*
    public set progressNotify(callback: (rowsProcessed: number) => boolean) { // return of true means cancel!
        this._progressNotify = callback;
    }
    */
    //getChildItems: (record: ViewRec) => ViewRec[];
    //hasChildItems: (record: ViewRec) => boolean; // we could get by with just checking getChildren() for undefined or empty, but might be expensive to acquire the child list

    // if this exists, keep the total of all recs here whenever totals are calculated (setViewRecs() sends in a record to put here for the grid footer row)
    public get viewRecTotals(): ViewGroupRec {
        return this._viewRecTotals;
    } 

    public set viewRecTotals(value: ViewGroupRec) {
        this._viewRecTotals = value;
    } 

    /*
    set viewGroupRecService(value: ViewGroupRecService) {
        this._viewGroupRecService = value;
    }

    get viewGroupRecService(): ViewGroupRecService {
        return this._viewGroupRecService;
    }
    */
    get viewRecTypeId(): string {
        return this._viewRecTypeId;
    }

    public getViewRecByIndex(rowIndex: number): ViewRec | undefined {

        if (rowIndex < 0 || rowIndex >= this._rows.length)
            return undefined;

        return this._rows[rowIndex].dataItem;
    }

    public getRowByIndex(rowIndex: number): ViewRow | undefined  {

        if (rowIndex < 0 || rowIndex >= this._rows.length)
            return undefined;

        return this._rows[rowIndex];
    }

    public getRowCount(): number {
        return this._rows ? this._rows.length : 0;
    }

    public getViewRecById(id: string): ViewRec | undefined {
        for (let ix = 0; ix < this._rows.length; ++ix) {
            if (this._rows[ix].dataItem.id === id) {
                return this._rows[ix].dataItem;
            }
        }

        return undefined;
    }

    public getRowIndexFromId(id: string): number {
        for (let ix = 0; ix < this._rows.length; ++ix) {
            if (this._rows[ix].dataItem.id === id) {
                return ix;
            }
        }

        return -1;
    }

    public setViewRecs(viewRecTypeId: string, viewRecs: ViewRec[], factory?: (params: any, optTemplateRec?: ViewRec) => ViewGroupRec, factoryParams?: any): void {
        this._viewRecTypeId = viewRecTypeId;
        this._groupRowFactory = factory;
        this._groupRowFactoryParams = factoryParams;
        this._viewRecs = viewRecs;
    }

    public getViewRecs(): ViewRec[]{
        return this._viewRecs;
    }

    public addToViewRecs(viewRecTypeId: string, viewRecs: ViewRec[]): void {
        if (viewRecs) {
            viewRecs.forEach(vr => this._viewRecs.push(vr));
        }
    }

    public removeViewRecsByIds(viewRecIds: string[]): void {
        if (viewRecIds) {
            let index = 0;
            this._viewRecs.forEach(viewRec => {
                if (viewRec && viewRecIds.any(id => id == viewRec.id))
                    this._viewRecs.removeAtIndex(index);
                ++index;
            });

            index = 0;
            this._rows.forEach(row => {
                if (row && viewRecIds.any(id => id == row.dataItem["id"]))
                    this._rows.removeAtIndex(index);
                ++index;
            });
        }
    }

    // This name is slightly a lie - we really return the last group sort index + 1 thas has grouping.
    // We actually allow "gaps" in the grouping (e.g Sort[0] groups and Sort[2] groups but Sort[1] does not).  We will return 3 because 
    // users of this routine don't care about gap's.  They want know how many working recs they need to prepare for grouping, indexed by level.
    private getNumberOfGroupLevels(sorts: ViewSortInfo[]): number {

        let groupCount = 0;
        for (let ix = 0; ix < sorts.length; ++ix) {
            if (sorts[ix].grouping !== GroupMode.None)
                groupCount = ix + 1;
        }

        return groupCount;
    }

    // Take the table of items that is current and recalulate all totals on all grouping rows.
    // At the moment, the performance is so good that I have not bothered to added  
    // retotalling of just a range of items.  We may want to add that down the road if needed, especially
    // if we come up with a ViewRec whose totaling methods (addToTotals, zeroTotals, etc.) is very
    // costly to execute for some reason.
    public totalizeTable(sorts: ViewSortInfo[]) {
        let rowIndex = 0;
        let rowIndexStopAt = -1;

        if (!this._groupRowFactory)
            return;

        try {
            const timeStart = Date.now();
            const rows = this._rows;
            const numberOfRecs = rows.length;
            const templateItem: ViewRec = numberOfRecs <= 0 ? undefined: rows[0].dataItem;
            const grandWorkingRec = this._groupRowFactory(this._groupRowFactoryParams, templateItem);
            const workingRecs: ViewGroupRec[] = [];
            const numberOfGroupLevels = this.getNumberOfGroupLevels(sorts);

            grandWorkingRec.groupType = ViewRecGroupType.GrandTotal;

            for (let ix = 0; ix < sorts.length; ++ix) {
                // create places to hold total for tailtoals records, but not headtoatals cuz we work from top to bottom
                if (sorts[ix].grouping == GroupMode.HeadingsAndTailTotals || sorts[ix].grouping == GroupMode.TailTotals) {
                    workingRecs[ix] = this._groupRowFactory(this._groupRowFactoryParams, templateItem);
                    workingRecs[ix].groupType = ViewRecGroupType.TailTotal;
                    workingRecs[ix].level = ix;
                }
            }

            // just in case we ever decide to allow the grand total on the top, let us not assume it is last
            let grandTotalRow: ViewGroupRec | undefined = undefined;

            for (let ix = 0; ix < numberOfRecs; ++ix) {
                const item: ViewGroupRec = rows[ix].dataItem;
                let groupType = ViewRecGroupType.None;
                if (item && item.hasOwnProperty("groupType"))
                    groupType = item["groupType"];

                rowIndex = ix;

                if (rowIndexStopAt == rowIndex)
                    rowIndexStopAt = -1; // set a breakpoint here

                if (groupType === ViewRecGroupType.None) {
                    for (let ixWork = 0; ixWork < numberOfGroupLevels; ++ixWork) {
                        if (workingRecs[ixWork]) {
                            this.addToTotals(workingRecs[ixWork], item);
                        }
                    }

                    if (grandWorkingRec)
                        this.addToTotals(grandWorkingRec, item);

                } else if (groupType === ViewRecGroupType.Heading) {
                    this.zeroOutTotals(item);
                } else if (item.groupType === ViewRecGroupType.HeadTotal) {
                    const itemLevel = item.level;
                    if (workingRecs[itemLevel])
                        this.totalsComplete(workingRecs[itemLevel]);

                    this.zeroOutTotals(item);
                    workingRecs[itemLevel] = item;
                } else if (item.groupType === ViewRecGroupType.TailTotal) {
                    const itemLevel = item.level;

                    this.copyTotals(item, workingRecs[itemLevel]);
                    this.totalsComplete(item);
                    this.zeroOutTotals(workingRecs[itemLevel]);
                } else if (item.groupType === ViewRecGroupType.GrandTotal) {
                    grandTotalRow = item;
                }
            }

            for (let ix = 0; ix < numberOfGroupLevels; ++ix) {
                if (workingRecs[ix] && workingRecs[ix].groupType == ViewRecGroupType.HeadTotal)
                    this.totalsComplete(workingRecs[ix]);
            }


            if (grandWorkingRec && grandTotalRow) {
                this.copyTotals(grandTotalRow, grandWorkingRec);
                this.totalsComplete(grandTotalRow);
            }

            if (this.viewRecTotals) {
                this.copyTotals(this.viewRecTotals, grandWorkingRec);
                this.totalsComplete(this.viewRecTotals);
            }

            const timeEnd = Date.now();
            console.log("ViewTable.totalizeTable completed in " + ((timeEnd - timeStart) / 1000) + " seconds");

        }
        catch (error)
        {
            TwineException.logException(error);
        }

        rowIndex = 0;
    }

    // This may be used by the status bar to aquire a record with all the totals
    public totalizeViewRecs(totalsOut: ViewGroupRec) {

        if (!this._groupRowFactory)
            return;

        try {
            const timeStart = Date.now();
            const viewRecs = this._viewRecs;
            //const totalsFields = this._totalsFields; 
            const numberOfRecs = viewRecs.length;
            const templateItem: ViewRec | undefined= numberOfRecs <= 0 ? undefined : viewRecs[0];
            const temp = this._groupRowFactory(this._groupRowFactoryParams, templateItem);

            temp.groupType = ViewRecGroupType.TailTotal;
            this.clone(temp, totalsOut);
            this.zeroOutTotals(temp);

            for (let ix = 0; ix < numberOfRecs; ++ix) {
                const item: ViewRec = viewRecs[ix];

                this.addToTotals(temp, item);
            }

            this.copyTotals(totalsOut, temp);
            this.totalsComplete(totalsOut);
            const timeEnd = Date.now();

            console.log("ViewTable.totalizeViewRecs completed in " + ((timeEnd - timeStart) / 1000) + " seconds");
          
        }
        catch (error)
        {
            TwineException.logException(error);
        }
    }
    
    private compareRows(row1: ViewRow, row2: ViewRow, sorts: SortInfo[]): number {
        const viewRec1 = row1.dataItem as ViewRec;
        const viewRec2 = row2.dataItem as ViewRec;

        if (viewRec1 == undefined && viewRec2 == undefined)
            return 0;

        if (viewRec1 == undefined)
            return -1;

        return this.compare(viewRec1, viewRec2, sorts);
    }

    private createSeparatorRow(
        sorts: ViewSortInfo[],
        level: number): ViewRow {

        return this.createGroupRow(
            sorts,
            ViewRecGroupType.Separator,
            level,
            undefined);
    }

    private createGroupRow(
        sorts: ViewSortInfo[],
        groupType: ViewRecGroupType,
        level: number,
        copyFrom?: ViewRec): ViewRow {

        //const viewRecTypeId = this._viewRecTypeId;
        let groupRow: ViewGroupRow | ViewRow | undefined;

        try {
            const viewRec = this._groupRowFactory(this._groupRowFactoryParams, copyFrom);
            let levelsToCopy = level;
            if (levelsToCopy >= sorts.length)
                levelsToCopy = sorts.length - 1;

            //viewRec.setRecType(viewRecTypeId);
            viewRec.groupType = groupType;
            viewRec.level = level;

            if (copyFrom != undefined) {
                if (groupType === ViewRecGroupType.HeadTotal ||
                    groupType === ViewRecGroupType.TailTotal ||
                    groupType === ViewRecGroupType.Heading) {

                    // a group row needs to contain a copy of all the fields it will display
                    for (let ix = 0; ix <= levelsToCopy; ix++) {
                        const sort = sorts[ix];
                        let fieldName = sort.fieldName;

                        this.copyFieldValue(viewRec, copyFrom, fieldName);

                        let groupDescripOrName: GroupOverrideDescripOrName | undefined;

                        if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading) {
                            groupDescripOrName = sort.groupHeadDescripOrName;
                        } else if (groupType === ViewRecGroupType.TailTotal) {
                            groupDescripOrName = sort.groupTailDescripOrName;
                        }

                        if (groupDescripOrName) {
                            let fieldNames = FieldUtils.getCurlyKeyFieldNames(groupDescripOrName.display);
                            for (fieldName of fieldNames) {
                                this.copyFieldValue(viewRec, copyFrom, fieldName);
                            }

                            let value = FieldUtils.resolveFieldNameCurlyKeys(copyFrom, {getFieldValue: this.getFieldValue}, groupDescripOrName.display, groupDescripOrName.dataType, groupDescripOrName.dataTypeMap);
                            if (groupDescripOrName.displayUnassigned && groupDescripOrName.fieldNameTestUnassigned) {
                                let valueTest = this.getFieldValue(copyFrom, groupDescripOrName.fieldNameTestUnassigned);
                                if (!valueTest)
                                    value = FieldUtils.resolveFieldNameCurlyKeys(copyFrom, {getFieldValue: this.getFieldValue}, groupDescripOrName.displayUnassigned, groupDescripOrName.dataType, groupDescripOrName.dataTypeMap);
                            }
                        
                            this.setFieldValue(viewRec, groupDescripOrName.fieldNameOfColumn, value);
                        }
                    }
                }
            }

            //viewRec.setRecType(viewRecTypeId);
            viewRec.groupType = groupType;
            viewRec.level = level;

            if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading || groupType === ViewRecGroupType.TailTotal)
                viewRec.sorts = sorts;

            // Note: tailTotals and separators cannot be a wijmo GroupRow. use regular wijmo Row
            if ((groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading)) {
                let row = new ViewGroupRow();
                row.level = level;
                row.isCollapsed = false;
                groupRow = row;
            } else {
                let row = new ViewRow();
                groupRow = row;
            }

            groupRow.dataItem = viewRec;

            if (this._rowCreatedNotify)
                this._rowCreatedNotify(viewRec, groupRow);
        }
        catch (error)
        {
            TwineException.logException(error);
        }

        return Object.throwIfUndefined(groupRow);
    }

    private createGrandTotalRow(grandTotalRowInfo?: GrandTotalRowInfo, optTemplate?: ViewRec): ViewRow {
        const viewRec = this._groupRowFactory(this._groupRowFactoryParams, optTemplate); //new EstimatingEntity(this._estimate.id, typeId);

        viewRec.groupType = ViewRecGroupType.GrandTotal;

        if (grandTotalRowInfo != undefined && grandTotalRowInfo.showGrandTotal && grandTotalRowInfo.displayInColumn) {
            let value = grandTotalRowInfo.getRowText(viewRec, { getFieldValue: this.getFieldValue });
            this.setFieldValue(viewRec, grandTotalRowInfo.displayInColumn, value);
        }

        const grandTotalRow = new ViewRow();

        grandTotalRow.dataItem = viewRec;

        if (this._rowCreatedNotify)
            this._rowCreatedNotify(viewRec, grandTotalRow);

        return grandTotalRow;
    }

    public recordMatchesConditions(viewRec: ViewRec, conditions: ViewConditionInfo[]): boolean {
        // TODO: complete this
        // TODO: FIX! Had to rewrite a lot of this to pass null checks correctly.  Please double check I did it correctly.
        for (let condition of conditions)
        {
            let value = this.getFieldValue(viewRec, condition.fieldName);
            let typeofValue = typeof value;

            let match = false;
            switch (typeofValue) {
                case "string":
                    let valueAsString = value.toString();
                    let compareToAsString = condition.value.toString();
                    if (!condition.matchCase) {
                        valueAsString = valueAsString.toLocaleLowerCase();
                        compareToAsString = compareToAsString.toLocaleLowerCase();
                    }
                    match = this.matchString(condition.criteria, valueAsString, compareToAsString);
                    break;
                case "number":
                    match = this.matchNumber(condition.criteria, value, condition.value);
                    break;
                case "boolean":
                    match = this.matchBoolean(condition.criteria, value, condition.value);
                    break;
                case "object":
                {
                    if (condition.criteria == ConditionCriteria.IsAssigned)
                        match = (value !== undefined && value !== null);
                    break;
                }

                default:
                    // TODO: Add Date?
                    // I just made it a failed match if that happens.
                    return false;
            }

            if (condition.not)
                match = !match;

            if (!match)
                return false;
        }

        return true;
    }

    /**
     * Determines whether two string values match the provided criteria.
     * @param criteria - The conditional criteria to match.
     * @param value - The value to check.
     * @param compareTo - The value representing the condition.
     */
    private matchString(criteria: ConditionCriteria, value: string, compareTo: string): boolean {

        switch (criteria) {
            case ConditionCriteria.Contains:
                return value.indexOf(compareTo) < 0;
            case ConditionCriteria.BeginsWith:
                return value.startsWith(compareTo);
            case ConditionCriteria.EndsWith:
                return value.endsWith(compareTo);
            case ConditionCriteria.LessThan:
                // TODO: Does this need a special alpha-numeric comparer?
                return value < compareTo;
            case ConditionCriteria.LessThanOrEqualTo:
                return value <= compareTo;
            case ConditionCriteria.GreaterThan:
                return value > compareTo;
            case ConditionCriteria.GreaterThanOrEqualTo:
                return value > compareTo;
            case ConditionCriteria.EqualTo:
                return value == compareTo;
            case ConditionCriteria.NotEqualTo:
                return value != compareTo;
            case ConditionCriteria.IsAssigned:
                return value != "";
        }

        return false;
    }

    /**
     * Determines whether two number values match the provided criteria.
     * @param criteria - The conditional criteria to match.
     * @param value - The value to check.
     * @param compareTo - The value representing the condition.
     */
    private matchNumber(criteria: ConditionCriteria, value: number, compareTo: number): boolean {

        switch (criteria) {
            case ConditionCriteria.Contains:
            case ConditionCriteria.BeginsWith:
            case ConditionCriteria.EndsWith:
                // None of these apply to numbers.
                return false;
            case ConditionCriteria.LessThan:
                return value < compareTo;
            case ConditionCriteria.LessThanOrEqualTo:
                return value <= compareTo;
            case ConditionCriteria.GreaterThan:
                return value > compareTo;
            case ConditionCriteria.GreaterThanOrEqualTo:
                return value >= compareTo;
            case ConditionCriteria.EqualTo:
                return value == compareTo;
            case ConditionCriteria.NotEqualTo:
                return value != compareTo;
            case ConditionCriteria.IsAssigned:
                return value != 0;
        }

        return false;
    }

    /**
     * Determines whether two number values match the provided criteria.
     * @param criteria - The conditional criteria to match.
     * @param value - The value to check.
     * @param compareTo - The value representing the condition.
     */
    private matchBoolean(criteria: ConditionCriteria, value: boolean, compareTo: boolean): boolean {

        switch (criteria) {
        case ConditionCriteria.EqualTo:
            return value == compareTo;
        case ConditionCriteria.NotEqualTo:
            return value != compareTo;
        case ConditionCriteria.IsAssigned:
            return value != false;
        }

        return false;
    }

    public getConditionedRows(viewRecs: ViewRec[], conditions: ViewConditionInfo[]): ViewRow[] {
        const timeStart = Date.now();
        const numberOfConditions = conditions == undefined ? 0 : conditions.length;
        const rows: ViewRow[] = [];

        viewRecs.forEach((viewRec, i, a) => {
            const isDeleted = false;//TODO: viewRec.isDeleted;

            // TODO add notion of viewInfo that can display deleted

            const matchesConditions = !isDeleted && (numberOfConditions == 0 || this.recordMatchesConditions(viewRec, conditions));
            if (matchesConditions) {
                let row: ViewRow | ViewGroupRow;

                //if (!viewRec.hasChildItems)
                row = new ViewRow();
                //else {
                //    let groupRow = new GroupRow();
                //    groupRow.level = 0;
                //    groupRow.isCollapsed = false;
                //    row = groupRow;
                //}

                row.dataItem = viewRec;
                if (this._rowCreatedNotify)
                    this._rowCreatedNotify(viewRec, row);

                rows.push(row);
            }
        });

        this._rows = rows;
        return rows;
    }

    public sortRows(rows: ViewRow[], sorts: ViewSortInfo[]): void {
        const timeStart = Date.now();

        if (rows.length)
            rows.sort((elem1, elem2) => this.compareRows(elem1, elem2, sorts));

        const timeEndSort = Date.now();
        console.log("ViewTable.sortRows completed in " + ((timeEndSort - timeStart) / 1000) + " seconds");
    }


    // this is just some speculative code for handling something like assembly members
    /*
    public insertChildItems(rows: ViewRow[], sorts: ViewSortInfo[], descriptionOrNameFieldName: string): ViewRow[] {
        let newRows: ViewRow[] = [];
        let changed = false;

        let parentLevel = this.getNumberOfGroupLevels(sorts);

        for (let ix = 0; ix < rows.length; ++ix) {
            let row = rows[ix];
            let viewRec: ViewRec = row.dataItem;
            if (viewRec) {
                if (!viewTableOps.hasChildItems(viewRec))
                    newRows.push(row);
                else {
                    let groupRow = new ViewGroupRow();
                    groupRow.level = parentLevel;
                    groupRow.dataItem = row.dataItem;
                
                    newRows.push(groupRow);

                    let children = viewTableOps.getChildItems(viewRec);
                    if (children && children.length > 0) {
                        changed = true;
                        children.forEach((childRec) => {
                            const childRow = new ViewRow();
                            childRow.parentRow = groupRow;
                            childRow.dataItem = childRec;
                            viewTableOps.rowCreated(viewRec, childRow);
                            newRows.push(childRow);
                        });

                        let viewRecGroup = groupRow.dataItem as ViewRec;
                        let endGroupRow = new ViewGroupRow();
                        endGroupRow.parentRow = groupRow.parentRow;
                        endGroupRow.level = groupRow.level;
                        endGroupRow.dataItem = this._groupRowFactory(this._groupRowFactoryParams, viewRecGroup);

                        // TODO: fix this hack
                        let estimate = viewRec["estimate"] as Estimate;
                        let visible = estimate != null ? estimate.testAssemblyShowEnd : false;
                        let description = viewRec[descriptionOrNameFieldName"];
                        endGroupRow.dataItem[descriptionOrNameFieldName] = "End " + description;
                        endGroupRow.visible = visible;
                        newRows.push(endGroupRow);
                    }
                }
            }
        }
        return changed ? newRows : rows;
    }
    */

    // check for two values being different, but resolve undefined into appropriate default value
    private valuesAreDifferent(value1: number | boolean | string, value2:number | boolean | string): boolean {
        let diff = value1 !== value2;

        if (diff) {
            const typeofValue1 = typeof value1;
            const typeofValue2 = typeof value2;

            const missingValue1 = (typeofValue1 === "undefined" || value1 == null);
            const missingValue2 = (typeofValue2 === "undefined" || value2 == null);
            if (missingValue1) {
                if (typeofValue2 == "number")
                    diff = value2 != 0;
                else if (typeofValue2 == "string")
                    diff = value2 != "";
                else if (typeofValue2 == "boolean")
                    diff = value2 != false;
            } else if (missingValue2) {
                if (typeofValue1 == "number")
                    diff = value1 != 0;
                else if (typeofValue1 == "string")
                    diff = value1 != "";
                else if (typeofValue1 == "boolean")
                    diff = value1 != false;
            }
        }

        return diff;        
    }

    // Take the viewTable's viewRecs and create an array of Row sorted and grouped by the sorts and grandTotalRow settings
    // This is capable of building a table that is identical to what a WinEst filter can show, e.g. sort levels that can be 
    // generate no group rows or that can generate Heading, Heading Totals, Tail Totals and optional Separators on any grouped level.
    public createSortedAndGroupedRows(sorts: ViewSortInfo[], conditions: ViewConditionInfo[], grandTotalRowInfo?: GrandTotalRowInfo): ViewRow[] {
        const timeStart = Date.now();
        const viewRecs = this._viewRecs;
        const viewRecTypeId = this._viewRecTypeId;
        const noSorts = sorts == undefined || sorts.length === 0;
        const noConditions = conditions == undefined || conditions.length === 0;

        console.log("Beginning ViewTable.createSortedAndGroupedRows");

        if (viewRecs == null || viewRecs.length == 0)
            return [];

        let addOrderField = this._orderFieldName;      

        if (noSorts && grandTotalRowInfo == undefined && noConditions && ! addOrderField) {
            return this.createRows();
        }

        const numericTextAsNumber = true;// give user control of this somehow, maybe even on a per-sort basis
        const didSeps: boolean[] = [];


        const tableBuild = new TableBuild(viewRecTypeId, sorts, addOrderField, grandTotalRowInfo);
        // TableCreation might create a modified copy of the sort sent in if there is an orderfield
        sorts = tableBuild.sorts;
        sorts.forEach(s => didSeps.push(false));

        const numberOfSorts = sorts.length;

        let newRows: ViewRow[] = [];
        try {
            let sortedRows = this.getConditionedRows(viewRecs, conditions);

            this.sortRows(sortedRows, sorts);

            if (sortedRows.length === 0)
                tableBuild.showGrandTotal = false; // TODO: decide if this is what we want

            if (!(tableBuild.anyHeads || tableBuild.anyTails || tableBuild.anySeps) || !this._groupRowFactory || sortedRows.length === 0) {
                newRows = sortedRows;
            } else {
                let sortedRowsIndex = 0;
                let viewRecCurrent: ViewRec = sortedRows[sortedRowsIndex].dataItem;
                let viewRecNext: ViewRec | undefined;
                let parentRow: ViewRow | undefined = undefined;

                // not sure we will ever support this notion - Grand Total row at the top of the view
                if (tableBuild.showGrandTotal && tableBuild.grandTotalAtTop && grandTotalRowInfo != undefined) {
                    newRows.push(this.createGrandTotalRow(grandTotalRowInfo, viewRecCurrent));
                }

                // if we are showing headers, we generate the first set of them before we do anything else
                if (tableBuild.anyHeads) {
                    for (let ix = 0; ix < numberOfSorts; ++ix) {
                        if (tableBuild.groupByHeading[ix] || tableBuild.groupByHeadTotal[ix]) {
                            let groupType = tableBuild.groupByHeading[ix] ? ViewRecGroupType.Heading : ViewRecGroupType.HeadTotal;
                            let groupRow = this.createGroupRow(sorts, groupType, ix, viewRecCurrent);
                            if (parentRow)
                                groupRow.parentRow = parentRow;

                            newRows.push(groupRow);
                            parentRow = groupRow;
                        }
                    }
                }

                let transition = 0;
                let rowCurrent: ViewRow | undefined;
                let rowNext: ViewRow | undefined;

                while (sortedRowsIndex < sortedRows.length) {
                    rowCurrent = sortedRows[sortedRowsIndex];
                    // last item?
                    if (sortedRowsIndex == sortedRows.length - 1) {
                        rowNext = rowCurrent;
                        break;
                    }

                    rowNext = sortedRows[sortedRowsIndex + 1];

                    viewRecCurrent = rowCurrent.dataItem;
                    viewRecNext = rowNext.dataItem;
                    // TODO: FIX! Not sure what should happen in this case.
                    if (viewRecNext == undefined)
                        continue;

                    transition = 0;

                    // Figure out if the current item and the next item are a transition between grouping levels, i.e
                    // if we need to insert one or more group rows between them.  A value greater than 0 indicates 
                    // we are transitioning on sort level+1
                    for (let level = 0; level < tableBuild.sortFieldNames.length; ++level) {
                        let fieldName = tableBuild.sortFieldNames[level];
                        let valueCurrent = this.getFieldValue(viewRecCurrent, fieldName);
                        let valueNext = this.getFieldValue(viewRecNext, fieldName);

                        if (this.valuesAreDifferent(valueCurrent, valueNext)) {
                            transition = level + 1;
                            break;
                        }
                    }

                    rowCurrent.parentRow = parentRow as ViewRow;
                    newRows.push(rowCurrent);

                    sortedRowsIndex++;

                    if (transition > 0) {

                        if (tableBuild.anySeps) {
                            for (let ix = 0; ix < numberOfSorts; ++ix)
                                didSeps[ix] = false;
                        }

                        if (tableBuild.anyTails) {
                            // do any tail totals rows after the current item
                            for (let ix = transition - 1, tailLevel = numberOfSorts - 1; ix < numberOfSorts; ++ix, --tailLevel) {
                                if (tableBuild.groupByTailTotal[tailLevel]) {
                                    newRows.push(this.createGroupRow(sorts, ViewRecGroupType.TailTotal, tailLevel, viewRecCurrent));

                                    if (tableBuild.numberOfSeparators[tailLevel] && !didSeps[tailLevel]) {
                                        for (let ixSep = 0; ixSep < tableBuild.numberOfSeparators[tailLevel]; ++ixSep)
                                            newRows.push(this.createSeparatorRow(sorts, tailLevel));
                                    }
                                }
                            }
                        }

                        if (tableBuild.anyHeads) {
                            // do any heading rows before the next item
                            for (let headLevel = transition - 1; headLevel < numberOfSorts; ++headLevel) {
                                if (tableBuild.groupByHeading[headLevel] || tableBuild.groupByHeadTotal[headLevel]) {
                                    let groupType = tableBuild.groupByHeading[headLevel] ? ViewRecGroupType.Heading : ViewRecGroupType.HeadTotal;
                                    if (tableBuild.anySeps) {
                                        if (tableBuild.numberOfSeparators[headLevel] && !didSeps[headLevel]) {
                                            for (let ixSep = 0; ixSep < tableBuild.numberOfSeparators[headLevel]; ++ixSep)
                                                newRows.push(this.createSeparatorRow(sorts, headLevel));
                                        }
                                    }

                                    let groupRow = this.createGroupRow(sorts, groupType, headLevel, viewRecNext);
                                    if (parentRow)
                                        groupRow.parentRow = parentRow;

                                    newRows.push(groupRow);
                                    parentRow = groupRow;
                                }
                            }

                            parentRow = undefined;
                        }
                    }
                }

                // we are the end, so all there is to do is the last row and final tail totals and separators
                if (rowNext) {
                    if (parentRow)
                        rowNext.parentRow = parentRow;
                    newRows.push(rowNext);
                }

                if (tableBuild.anyTails) {
                    if (tableBuild.anySeps) {
                        for (let ix = 0; ix < numberOfSorts; ++ix)
                            didSeps[ix] = false;
                    }

                    for (let ix = 0, tailLevel = numberOfSorts - 1; ix < numberOfSorts; ++ix, --tailLevel) {
                        if (tableBuild.groupByTailTotal[tailLevel]) {
                            newRows.push(this.createGroupRow(sorts, ViewRecGroupType.TailTotal, tailLevel, viewRecCurrent));

                            if (tableBuild.anySeps) {
                                if (tableBuild.numberOfSeparators[tailLevel] && !didSeps[tailLevel]) {
                                    for (let ixSep = 0; ixSep < tableBuild.numberOfSeparators[tailLevel]; ++ixSep)
                                        newRows.push(this.createSeparatorRow(sorts, tailLevel));
                                }
                            }
                        }
                    }
                }

                // And if the is a grand totalo row, add that at the very end
                if (tableBuild.showGrandTotal && !tableBuild.grandTotalAtTop) {
                    newRows.push(this.createGrandTotalRow(grandTotalRowInfo, viewRecCurrent));
                }
            }
        }
        catch (error) {
            TwineException.logException(error);
        }

        const timeEnd = Date.now();
        console.log("ViewTable.createSortedAndGroupedRows completed in " + ((timeEnd - timeStart) / 1000) + " seconds");
        //DW: Remove when done
        for (let i = 0; i < Math.min(5, newRows.length); i++) {
            console.log(`ViewTable.createSortedAndGroupedRows: row ${i}, height ${newRows[i].height}`);
        }

        //newRows = this.insertChildItems(newRows, sorts);

        this._rows = newRows;
        this.totalizeTable(sorts);

        return this._rows;
    }

    // build an array of wijmo rows that are not sorted or grouped 
    public createRows(): ViewRow[] {
        const rows = new Array<ViewRow>();
        let viewRecs = this._viewRecs;
        viewRecs.forEach((viewRec, i, a) => {
            const row = new ViewRow();
            row.dataItem = viewRec;
            if (this._rowCreatedNotify)
                this._rowCreatedNotify(viewRec, row);

            rows.push(row);
        });

        this._rows = rows;

        return this._rows;
    }


    private setFieldValue(rec: object, fieldName: string, value): any {
        if (this._fieldValueSetter)
            return this._fieldValueSetter(rec, fieldName, value);

        return FieldPath.setValueFromPropertyPath(rec, fieldName, value);
    }

    private getFieldValue(rec: object, fieldName: string): any {
        if (this._fieldValueGetter)
            return this._fieldValueGetter(rec, fieldName);

        return FieldPath.getValueFromPropertyPath(rec, fieldName);
    }

    private copyFieldValue(rec: object, copyFrom: object, fieldName: string): any  {
        if (this._fieldValueCopier)
            return this._fieldValueCopier(rec, copyFrom, fieldName);

        const value = this.getFieldValue(copyFrom, fieldName);
        return this.setFieldValue(rec, fieldName, value);
    }

    private compare(record1: object, record2: object, sortInfos: SortCompare[]): number {
        if (this._objectComparer)
            return this._objectComparer(record1, record2, sortInfos);

        const cmp = FieldUtils.compareFields(record1, record2, sortInfos, this._fieldValueGetter, this._orderOverride);
        return cmp;
    }

    private clone(rec: ViewRec, copyFrom: ViewRec): void {
        if (this._cloner) {
            this._cloner(rec, copyFrom);
            return;
        }

        Object.keys(copyFrom).forEach(key => {
            const value = this.getFieldValue(copyFrom, key);
            this.setFieldValue(copyFrom, key, value);
        });
    }

    private addToTotals(toRec: object, fromRec: object): void {
        if (this._objectTotalsAddSubtractZero)
            this._objectTotalsAddSubtractZero(toRec, fromRec, 1);
        else
            this.addSubtractCopyTotals(toRec, fromRec, 1);
}

    private subtractFromTotals(toRec: object, fromRec: object): void {
        if (this._objectTotalsAddSubtractZero)
            this._objectTotalsAddSubtractZero(toRec, fromRec, -1);
        else
            this.addSubtractCopyTotals(toRec, fromRec, -1);
    }

    private zeroOutTotals(toRec: object): void {
        let dummy: object = {};
        
        if (this._objectTotalsAddSubtractZero)
            this._objectTotalsAddSubtractZero(toRec, dummy, 0);
        else
            this.addSubtractCopyTotals(toRec, dummy, 0);
}

    private copyTotals(toRec: object, fromRec: object): void {
        let dummy: object = {};

        this.zeroOutTotals(toRec);
        this.addToTotals(toRec, fromRec);
    }

    private totalsComplete(rec: object): void {
        if (this._objectTotalsCompleteNotify)
            this._objectTotalsCompleteNotify(rec);
    }


    private addSubtractCopyTotals(toRec: object, fromRec: object, mode: number): void {
        const totalingFieldNames = this.totalingFieldNames;

        if (totalingFieldNames) {
            for (let fieldName of totalingFieldNames)
                this.addSubtractCopyField(toRec, fromRec, mode, fieldName);
        } else {
            Object.keys(fromRec).forEach(fieldName => {
                const value = fromRec[fieldName];
                if (typeof value === "number")
                    this.addSubtractCopyField(toRec, fromRec, mode, fieldName);
            });
        }
    }

    private addSubtractCopyField(toRec: object, fromRec: object, mode: number, fieldName: string): void {
        let fromValue = this.getFieldValue(fromRec, fieldName);
        let fromType = typeof fromValue;
        let isFromNumber = (fromType === "number");

        if (!isFromNumber && fromType === "undefined") {
            fromValue = 0;
            isFromNumber = true;
        }

        if (isFromNumber) {
            let toVal = this.getFieldValue(toRec, fieldName);

            if (typeof (toVal) !== "number") {
                this.setFieldValue(toRec, fieldName, 0);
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

            this.setFieldValue(toRec, fieldName, toVal);
        }
    }

}



// this is a local class that collates all the detail in a view's sortinfos and conditions etc into a simple class that is easier to code against.
// This makes the code later easier to read.  So instead of 
// >>> if (sorts[headLevel].grouping === GroupMode.Headings || sorts[headLevel].grouping === GroupMode.HeadingsAndTailTotals)
// you can write
// >>> if (tableBuild.groupByHeading[headLevel])
//
// This also deals with the optional "order" sort, adding it to the end of the sortInfos.
class TableBuild {

    public showGrandTotal = false;
    public grandTotalAtTop = false;
    public sortFieldNames: string[] = [];
    public groupByHeading: boolean[] = [];
    public groupByHeadTotal: boolean[] = [];
    public groupByTailTotal: boolean[] = [];
    public numberOfSeparators: number[] = [];
    public didSeps: boolean[] = [];
    public anyHeads = false;
    public anyTails = false;
    public anySeps = false;
    //public orderFieldName: string | undefined;
    public numberOfSorts = 0;
    public sorts: ViewSortInfo[];

    constructor(viewRecTypeId: string,
        sorts: ViewSortInfo[],
        addOrderIfMissing: string | undefined, // name of order field
        grandTotalRowInfo ?: GrandTotalRowInfo) {

        let orderFieldName: string | undefined;

        if (addOrderIfMissing)
            orderFieldName = addOrderIfMissing;

        if (sorts == undefined)
            sorts = [];

        this.numberOfSorts = sorts.length;

        let anyOrderSort = false;

        this.showGrandTotal = grandTotalRowInfo ? grandTotalRowInfo.showGrandTotal : false;
        this.grandTotalAtTop = this.showGrandTotal && grandTotalRowInfo != undefined && grandTotalRowInfo.showAsFirstRow;

        for (let ix = 0; ix < this.numberOfSorts; ix++) {
            this.sortFieldNames.push(sorts[ix].fieldName);
            if (orderFieldName && sorts[ix].fieldName === orderFieldName)
                anyOrderSort = true;

            let grouping = sorts[ix].grouping;

            let headings = (grouping === GroupMode.Headings || grouping === GroupMode.HeadingsAndTailTotals);
            this.groupByHeading.push(headings);
            if (headings)
                this.anyHeads = true;

            let headTotals = grouping === GroupMode.HeadTotals;
            this.groupByHeadTotal.push(headTotals);
            if (headTotals)
                this.anyHeads = true;

            let tailTotals = (grouping === GroupMode.TailTotals || grouping === GroupMode.HeadingsAndTailTotals);
            this.groupByTailTotal.push(tailTotals);

            if (tailTotals)
                this.anyTails = true;

            let seperator = sorts[ix].separators;
            this.numberOfSeparators.push(seperator);

            if (seperator)
                this.anySeps = true;
        }

        this.sorts = sorts;
        if (!anyOrderSort && addOrderIfMissing && orderFieldName != undefined) {
            // add the tiebreaker "order" sort the record implements it
            let sortsPlus: ViewSortInfo[] = sorts.slice(0);

            sortsPlus.push(new ViewSortInfo(viewRecTypeId, orderFieldName, orderFieldName.toTitleCase(), DataType.Number, GroupMode.None));

            this.sorts = sortsPlus;

            this.sortFieldNames.push(orderFieldName);
            this.groupByHeading.push(false);
            this.groupByHeadTotal.push(false);
            this.groupByTailTotal.push(false);
            this.numberOfSeparators.push(0);
            this.numberOfSorts = sorts.length;
        }
    }
}

