import { ConditionCriteria, GroupMode, ViewSortInfo, ViewConditionInfo, GrandTotalRowInfo, GroupOverrideDescripOrName } from './ViewInfo'
import { SortInfo } from '../data/FieldInfo'
import { ViewRec, ViewRecGroupType, ViewUtils } from './ViewUtils'
import { DataType } from 'wijmo/wijmo'
import { TwineException } from '../../../../../../../libs/twine-libraries/src/lib/common/ui-commands/services/TwineException'
import { Estimate } from '../data/Estimate'

import { GroupRow as wjGroupRow } from 'wijmo/wijmo.grid'
import { Row as wjRow } from 'wijmo/wijmo.grid'
//import { Row } from 'wijmo/wijmo.grid'

// ViewTable creates and manages a sorted grouped table of items.  It expects records sent to it to be 
// of type ViewRec.  It returns an array of wijmo Row objects

export class ViewTable {
    private _viewInfoName: string;
    private _viewRecTypeId: string;
    private _viewRecs: ViewRec[]; // the viewRecs to build a set of rows from
    private _rows: Row[]; // the rows built from the viewRecs based on a viewInfo
    private _groupRowFactory: (id: number, viewRecTypeId: string, optTemplateRec?: ViewRec) => ViewRec;  // need something like this to make things record-agnostic
    private _nextGroupRowId: number;

    public viewRecTotals: ViewRec; // if this exists, keep the total of all recs here (setViewRecs() sends in a record to put here for the grid footer row)

    constructor(viewRecTypeId?: string, items?: ViewRec[], factory?: (id: number, viewRecType: string, optTemplateRec?: ViewRec) => ViewRec) {
        
        this._rows = [];
        this._viewRecs = items ? items : new Array<ViewRec>();
        this._viewRecTypeId = viewRecTypeId ? viewRecTypeId : "";
        if (factory)
            this._groupRowFactory = factory;
        
        this._nextGroupRowId = 0;

        this.createRows(this._viewRecs);
    }

    get viewRecTypeId(): string {
        return this._viewRecTypeId;
    }

    public getViewRecByIndex(rowIndex: number): ViewRec {

        if (rowIndex < 0 || rowIndex >= this._rows.length)
            throw new Error("bad row index");

        return this._rows[rowIndex].dataItem;
    }

    public getRowByIndex(rowIndex: number): Row {

        if (rowIndex < 0 || rowIndex >= this._rows.length)
            throw new Error("bad row index");

        return this._rows[rowIndex];
    }

    public getRowCount(): number {
        return this._rows ? this._rows.length : 0;
    }

    public getViewRecById(id: number): ViewRec | undefined {
        for (let ix = 0; ix < this._rows.length; ++ix) {
            if (this._rows[ix].dataItem.id === id) {
                return this._rows[ix].dataItem;
            }
        }

        return undefined;
    }

    public getRowIndexFromId(id: number): number {
        for (let ix = 0; ix < this._rows.length; ++ix) {
            if (this._rows[ix].dataItem.id === id) {
                return ix;
            }
        }

        return -1;
    }

    public setViewRecs(viewRecTypeId: string, viewRecs: ViewRec[], factory: (id: number, viewRecTypeId: string, optTemplateRec?: ViewRec) => ViewRec, viewRecTotals: ViewRec): void {
        this._viewRecTypeId = viewRecTypeId;
        this._groupRowFactory = factory;
        this._viewRecs = viewRecs;
        this.viewRecTotals = viewRecTotals;
    }

    // not sure if we will ever need this, but we give group rows in a table negative unique ids
    private getNextGroupRowId(): number {
        return --this._nextGroupRowId;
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
    totalizeTable(sorts: ViewSortInfo[]) {
        let rowIndex = 0;
        let rowIndexStopAt = -1;

        if (!this._groupRowFactory)
            return;

        try {
            const timeStart = Date.now();
            const rows = this._rows;
            const numberOfRecs = rows.length;
            const templateItem: ViewRec = numberOfRecs <= 0 ? undefined: rows[0].dataItem;
            const grandWorkingRec = this._groupRowFactory(this.getNextGroupRowId(), this._viewRecTypeId, templateItem);
            const workingRecs: ViewRec[] = [];
            const numberOfGroupLevels = this.getNumberOfGroupLevels(sorts);

            grandWorkingRec.groupType = ViewRecGroupType.GrandTotal;

            for (let ix = 0; ix < sorts.length; ++ix) {
                // create places to hold total for tailtoals records, but not headtoatals cuz we work from top to bottom
                if (sorts[ix].grouping == GroupMode.HeadingsAndTailTotals || sorts[ix].grouping == GroupMode.TailTotals) {
                    workingRecs[ix] = this._groupRowFactory(this.getNextGroupRowId(), this._viewRecTypeId, templateItem);
                    workingRecs[ix].groupType = ViewRecGroupType.TailTotal;
                    workingRecs[ix].level = ix;
                }
            }

            // just in case we ever decide to allow the grand total on the top, let us not assume it is last
            let grandTotalRow: ViewRec | undefined = undefined;

            for (let ix = 0; ix < numberOfRecs; ++ix) {
                const item: ViewRec = rows[ix].dataItem;
                rowIndex = ix;

                if (rowIndexStopAt == rowIndex)
                    rowIndexStopAt = -1; // set a breakpoint here

                if (item.groupType === ViewRecGroupType.None) {
                    for (let ixWork = 0; ixWork < numberOfGroupLevels; ++ixWork) {
                        if (workingRecs[ixWork]) {
                            workingRecs[ixWork].addToTotals(item, true);
                        }
                    }

                    if (grandWorkingRec)
                        grandWorkingRec.addToTotals(item, true);

                } else if (item.groupType === ViewRecGroupType.Heading) {
                    item.zeroOutTotals();
                } else if (item.groupType === ViewRecGroupType.HeadTotal) {
                    const itemLevel = item.level;
                    if (workingRecs[itemLevel])
                        workingRecs[itemLevel].totalsComplete();

                    item.zeroOutTotals();
                    workingRecs[itemLevel] = item;
                } else if (item.groupType === ViewRecGroupType.TailTotal) {
                    const itemLevel = item.level;

                    item.copyTotals(workingRecs[itemLevel], true);
                    item.totalsComplete();
                    workingRecs[itemLevel].zeroOutTotals();
                } else if (item.groupType === ViewRecGroupType.GrandTotal) {
                    grandTotalRow = item;
                }
            }

            for (let ix = 0; ix < numberOfGroupLevels; ++ix) {
                if (workingRecs[ix] && workingRecs[ix].groupType == ViewRecGroupType.HeadTotal)
                    workingRecs[ix].totalsComplete();
            }


            if (grandWorkingRec && grandTotalRow) {
                grandTotalRow.copyTotals(grandWorkingRec, true);
                grandTotalRow.totalsComplete();
            }

            if (this.viewRecTotals) {
                this.viewRecTotals.copyTotals(grandWorkingRec, true);
                this.viewRecTotals.totalsComplete();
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
    totalizeViewRecs(totalsOut: ViewRec) {
        if (!this._groupRowFactory)
            return;

        try {
            const viewRecs = this._viewRecs;
            //const totalsFields = this._totalsFields; 
            const numberOfRecs = viewRecs.length;
            const templateItem: ViewRec | undefined= numberOfRecs <= 0 ? undefined : viewRecs[0];
            const temp = this._groupRowFactory(this.getNextGroupRowId(), this._viewRecTypeId, templateItem);

            temp.groupType = ViewRecGroupType.TailTotal;
            temp.clone(totalsOut);
            temp.zeroOutTotals();

            for (let ix = 0; ix < numberOfRecs; ++ix) {
                const item: ViewRec = viewRecs[ix];

                temp.addToTotals(item, true);
            }

            totalsOut.copyTotals(temp, true);
        }
        catch (error)
        {
            TwineException.logException(error);
        }
    }
    
    private compareRows(row1: Row, row2: Row, sorts: SortInfo[], numericTextAsNumber: boolean): number {
        const viewRec1 = row1.dataItem as ViewRec;
        const viewRec2 = row2.dataItem as ViewRec;

        if (viewRec1 == undefined && viewRec2 == undefined)
            return 0;

        if (viewRec1 == undefined)
            return -1;

        return viewRec1.compareFields(viewRec2, sorts, numericTextAsNumber);
    }

    private createSeparatorRow(
        sorts: ViewSortInfo[],
        level: number): Row {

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
        copyFrom?: ViewRec): Row {

        const nameof = <T>(name: keyof T) => name;
        const viewRecTypeId = this._viewRecTypeId;
        let groupRow: GroupRow | Row | undefined;

        try {
            const viewRec = this._groupRowFactory(this.getNextGroupRowId(), viewRecTypeId, copyFrom);
            let levelsToCopy = level;
            if (levelsToCopy >= sorts.length)
                levelsToCopy = sorts.length - 1;

            viewRec.setRecType(viewRecTypeId);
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

                        viewRec.copyFieldValue(copyFrom, fieldName);

                        let groupDescripOrName: GroupOverrideDescripOrName | undefined;

                        if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading) {
                            groupDescripOrName = sort.groupHeadDescripOrName;
                        } else if (groupType === ViewRecGroupType.TailTotal) {
                            groupDescripOrName = sort.groupTailDescripOrName;
                        }

                        if (groupDescripOrName) {
                            let fieldNames = ViewUtils.getCurlyKeyFieldNames(groupDescripOrName.display);
                            for (fieldName of fieldNames) {
                                    viewRec.copyFieldValue(copyFrom, fieldName);
                            }

                            let value = ViewUtils.resolveFieldNameCurlyKeys(copyFrom, groupDescripOrName.display, groupDescripOrName.dataType);
                            if (groupDescripOrName.displayUnassigned) {
                                let valueTest = copyFrom.getFieldValue(groupDescripOrName.fieldNameTestUnassigned);
                                if (!valueTest)
                                    value = ViewUtils.resolveFieldNameCurlyKeys(copyFrom, groupDescripOrName.displayUnassigned, groupDescripOrName.dataType);
                            }
                        
                            viewRec.setFieldValue(groupDescripOrName.fieldNameOfColumn, value);
                        }
                    }
                }
            }

            viewRec.setRecType(viewRecTypeId);
            viewRec.groupType = groupType;
            viewRec.level = level;

            if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading || groupType === ViewRecGroupType.TailTotal)
                viewRec.sorts = sorts;

            // Note: tailTotals and separators cannot be a wijmo GroupRow. use regular wijmo Row
            if ((groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading)) {
                let row = new GroupRow();
                row.level = level;
                row.isCollapsed = false;
                groupRow = row;
            } else {
                let row = new Row();
                groupRow = row;
            }

            groupRow.dataItem = viewRec;

            viewRec.rowCreated(groupRow);
        }
        catch (error)
        {
            TwineException.logException(error);
        }

        return Object.throwIfUndefined(groupRow);
    }

    private createGrandTotalRow(grandTotalRowInfo?: GrandTotalRowInfo, optTemplate?: ViewRec): Row {
        const viewRec = this._groupRowFactory(this.getNextGroupRowId(), this._viewRecTypeId, optTemplate); //new EstimatingEntity(this._estimate.id, typeId);

        viewRec.groupType = ViewRecGroupType.GrandTotal;

        if (grandTotalRowInfo != undefined && grandTotalRowInfo.showGrandTotal && grandTotalRowInfo.displayInColumn)
            viewRec.setFieldValue(grandTotalRowInfo.displayInColumn, grandTotalRowInfo.getRowText(viewRec));

        const grandTotalRow = new Row();

        grandTotalRow.dataItem = viewRec;

        viewRec.rowCreated(grandTotalRow);

        return grandTotalRow;
    }

    recordMatchesConditions(viewRec: ViewRec, conditions: ViewConditionInfo[]): boolean {
        // TODO: complete this
        // TODO: FIX! Had to rewrite a lot of this to pass null checks correctly.  Please double check I did it correctly.
        for (let condition of conditions)
        {
            let value = viewRec.getFieldValue(condition.fieldName);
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

    getConditionedRows(viewRecs: ViewRec[], conditions: ViewConditionInfo[]): Row[] {
        const timeStart = Date.now();
        const numberOfConditions = conditions == undefined ? 0 : conditions.length;

        const rows: Row[] = [];

        viewRecs.forEach((viewRec, i, a) => {
            // TODO add notion of viewInfo that can display deleted

            const matchesConditions = !viewRec.isDeleted && (numberOfConditions == 0 || this.recordMatchesConditions(viewRec, conditions));
            if (matchesConditions) {
                let row: Row | GroupRow;

                //if (!viewRec.hasChildItems)
                    row = new Row();
                //else {
                //    let groupRow = new GroupRow();
                //    groupRow.level = 0;
                //    groupRow.isCollapsed = false;
                //    row = groupRow;
                //}

                row.dataItem = viewRec;
                viewRec.rowCreated(row);
                rows.push(row);
            }
        });

        this._rows = rows;
        return rows;
    }

    sortRows(rows: Row[], sorts: ViewSortInfo[]): void {
        const timeStart = Date.now();

        if (rows.length)
            rows.sort((elem1, elem2) => this.compareRows(elem1, elem2, sorts, true));

        const timeEndSort = Date.now();
        console.log("ViewTable.getSortedAndConditionedRows completed in " + ((timeEndSort - timeStart) / 1000) + " seconds");
    }

    insertChildItems(rows: Row[], sorts: ViewSortInfo[]): Row[] {
        let newRows: Row[] = [];
        let changed = false;

        let parentLevel = this.getNumberOfGroupLevels(sorts);

        for (let ix = 0; ix < rows.length; ++ix) {
            let row = rows[ix];
            let viewRec: ViewRec = row.dataItem;
            if (viewRec) {
                if (!viewRec.hasChildItems)
                    newRows.push(row);
                else {
                    let groupRow = new GroupRow();
                    groupRow.level = parentLevel;
                    groupRow.dataItem = row.dataItem;
                
                    newRows.push(groupRow);

                    let children = viewRec.getChildItems();
                    if (children && children.length > 0) {
                        changed = true;
                        children.forEach((childRec) => {
                            const childRow = new Row();
                            childRow.parentRow = groupRow;
                            childRow.dataItem = childRec;
                            viewRec.rowCreated(childRow);
                            newRows.push(childRow);
                        });

                        let viewRecGroup = groupRow.dataItem as ViewRec;
                        let endGroupRow = new GroupRow();
                        endGroupRow.parentRow = groupRow.parentRow;
                        endGroupRow.level = groupRow.level;
                        endGroupRow.dataItem = this._groupRowFactory(this.getNextGroupRowId(),
                            this._viewRecTypeId,
                            viewRecGroup);

                        // TODO: fix this hack
                        let estimate = viewRec["estimate"] as Estimate;
                        let visible = estimate != null ? estimate.testAssemblyShowEnd : false;
                        let description = viewRec["description"];
                        endGroupRow.dataItem["description"] = "End " + description;
                        endGroupRow.visible = visible;
                        newRows.push(endGroupRow);
                    }
                }
            }
        }
        return changed ? newRows : rows;
    }

    // Take the viewTable's viewRecs and create an array of Row sorted and grouped by the sorts and grandTotalRow settings
    // This is capable of building a table that is identical to what a WinEst filter can show, e.g. sort levels that can be 
    // generate no group rows or that can generate Heading, Heading Totals, Tail Totals and optional Separators on any grouped level.
    createSortedAndGroupedRows(sorts: ViewSortInfo[], conditions: ViewConditionInfo[], grandTotalRowInfo?: GrandTotalRowInfo): Row[] {
        const nameof = <T>(name: keyof T) => name;
        const timeStart = Date.now();
        const orderFieldName = nameof<ViewRec>("order");
        const numberOfSorts = sorts == undefined ? 0 : sorts.length;
        const numberOfConditions = conditions == undefined ? 0 : conditions.length;
        const viewRecs = this._viewRecs;
        const viewRecTypeId = this._viewRecTypeId;

        console.log("Beginning ViewTable.createSortedAndGroupedRows");


        if (numberOfSorts === 0 && grandTotalRowInfo == undefined && numberOfConditions === 0) {
            return this.createRows(viewRecs);
        }

        const numericTextAsNumber = true;// give user control of this somehow, maybe even on a per-sort basis

        let showGrandTotal = grandTotalRowInfo && grandTotalRowInfo.showGrandTotal;
        const grandTotalAtTop = showGrandTotal && grandTotalRowInfo != undefined && grandTotalRowInfo.showAsFirstRow;

        const sortFieldNames: string[] = [];
        const groupByHeading: boolean[] = [];
        const groupByHeadTotal: boolean[] = [];
        const groupByTailTotal: boolean[] = [];
        const showSeparators: boolean[] = [];
        const didSeps: boolean[] = [];
        let anyHeads = false;
        let anyTails = false;
        let anySeps = false;
        let anyOrderSort = false;

        // So what do we need in the way of group rows?  Let's take the info from the viewInfo's sorts and 
        // assemble the info we need in a clear way, by level.  
        // This makes the code later easier to read (and run a tiny tiny bit faster).  So instead of 
        // >>> if (sorts[headLevel].grouping === GroupMode.Headings || sorts[headLevel].grouping === GroupMode.HeadingsAndTailTotals)
        // you can test
        // >>> if (groupByHeading[headLevel])
        //
        for (let ix = 0; ix < numberOfSorts; ix++) {
            sortFieldNames.push(sorts[ix].fieldName);
            if (sorts[ix].fieldName === orderFieldName)
                anyOrderSort = true;

            let grouping = sorts[ix].grouping;

            let headings = (grouping === GroupMode.Headings || grouping === GroupMode.HeadingsAndTailTotals);
            groupByHeading.push(headings);
            if (headings)
                anyHeads = true;

            let headTotals = grouping === GroupMode.HeadTotals;
            groupByHeadTotal.push(headTotals);
            if (headTotals)
                anyHeads = true;

            let tailTotals = (grouping === GroupMode.TailTotals || grouping === GroupMode.HeadingsAndTailTotals);
            groupByTailTotal.push(tailTotals);

            if (tailTotals)
                anyTails = true;

            let seperator = sorts[ix].separators;
            showSeparators.push(seperator);

            if (seperator)
                anySeps = true;
        }

        let newRows: Row[] = [];
        try {
            if (!anyOrderSort) {
                // add the tiebreaker "order" sort the record implements it
                if (viewRecs.length > 0 && viewRecs[0].thisTypeOfRecordHasOrderField()) {
                    let sortsPlus: ViewSortInfo[] = sorts.slice(0);

                    sortsPlus.push(new ViewSortInfo(viewRecTypeId, orderFieldName, DataType.Number, GroupMode.None));

                    sorts = sortsPlus;

                    sortFieldNames.push(orderFieldName);
                    groupByHeading.push(false);
                    groupByHeadTotal.push(false);
                    groupByTailTotal.push(false);
                    showSeparators.push(false);
                }
            }

            let sortedRows = this.getConditionedRows(viewRecs, conditions);

            this.sortRows(sortedRows, sorts);

            if (sortedRows.length === 0)
                showGrandTotal = false; // TODO: decide if this is what we want

            if (!(anyHeads || anyTails || anySeps) || !this._groupRowFactory || sortedRows.length === 0) {
                newRows = sortedRows;
            } else {
                let sortedRowsIndex = 0;
                let viewRecCurrent: ViewRec = sortedRows[sortedRowsIndex].dataItem;
                let viewRecNext: ViewRec | undefined;
                let parentRow: Row | undefined = undefined;

                // not sure we will ever support this notion - Grand Total row at the top of the view
                if (showGrandTotal && grandTotalAtTop && grandTotalRowInfo != undefined) {
                    newRows.push(this.createGrandTotalRow(grandTotalRowInfo, viewRecCurrent));
                }

                // if we are showing headers, we generate the first set of them before we do anything else
                if (anyHeads) {
                    for (let ix = 0; ix < numberOfSorts; ++ix) {
                        if (groupByHeading[ix] || groupByHeadTotal[ix]) {
                            let groupType = groupByHeading[ix] ? ViewRecGroupType.Heading : ViewRecGroupType.HeadTotal;
                            let groupRow = this.createGroupRow(sorts, groupType, ix, viewRecCurrent);
                            if (parentRow)
                                groupRow.parentRow = parentRow;

                            newRows.push(groupRow);
                            parentRow = groupRow;
                        }
                    }
                }

                let transition = 0;
                let rowCurrent: Row | undefined;
                let rowNext: Row | undefined;

                while (sortedRowsIndex < sortedRows.length - 1) {
                    rowCurrent = sortedRows[sortedRowsIndex];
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
                    for (let level = 0; level < sortFieldNames.length; ++level) {
                        let fieldName = sortFieldNames[level];
                        let valueCurrent = viewRecCurrent.getFieldValue(fieldName);
                        let valueNext = viewRecNext.getFieldValue(fieldName);

                        if (valueCurrent !== valueNext) {
                            transition = level + 1;
                            break;
                        }
                    }

                    rowCurrent.parentRow = parentRow as Row;
                    newRows.push(rowCurrent);

                    sortedRowsIndex++;

                    if (transition > 0) {

                        if (anySeps) {
                            for (let ix = 0; ix < numberOfSorts; ++ix)
                                didSeps[ix] = false;
                        }

                        if (anyTails) {
                            // do any tail totals rows after the current item
                            for (let ix = transition - 1, tailLevel = numberOfSorts - 1; ix < numberOfSorts; ++ix, --tailLevel) {
                                if (groupByTailTotal[tailLevel]) {
                                    newRows.push(this.createGroupRow(sorts, ViewRecGroupType.TailTotal, tailLevel, viewRecCurrent));

                                    if (showSeparators[tailLevel] && !didSeps[tailLevel]) {
                                        newRows.push(this.createSeparatorRow(sorts, tailLevel));
                                    }
                                }
                            }
                        }

                        if (anyHeads) {
                            // do any heading rows before the next item
                            for (let headLevel = transition - 1; headLevel < numberOfSorts; ++headLevel) {
                                if (groupByHeading[headLevel] || groupByHeadTotal[headLevel]) {
                                    let groupType = groupByHeading[headLevel] ? ViewRecGroupType.Heading : ViewRecGroupType.HeadTotal;
                                    if (anySeps) {
                                        if (showSeparators[headLevel] && !didSeps[headLevel]) {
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

                if (anyTails) {
                    if (anySeps) {
                        for (let ix = 0; ix < numberOfSorts; ++ix)
                            didSeps[ix] = false;
                    }

                    for (let ix = 0, tailLevel = numberOfSorts - 1; ix < numberOfSorts; ++ix, --tailLevel) {
                        if (groupByTailTotal[tailLevel]) {
                            newRows.push(this.createGroupRow(sorts, ViewRecGroupType.TailTotal, tailLevel, viewRecCurrent));

                            if (anySeps) {
                                if (showSeparators[tailLevel] && !didSeps[tailLevel]) {
                                    newRows.push(this.createSeparatorRow(sorts, tailLevel));
                                }
                            }
                        }
                    }
                }

                // And if the is a grand totalo row, add that at the very end
                if (showGrandTotal && !grandTotalAtTop) {
                    newRows.push(this.createGrandTotalRow(grandTotalRowInfo, viewRecCurrent));
                }
            }
        }
        catch (error) {
            TwineException.logException(error);
        }

        const timeEnd = Date.now();
        console.log("ViewTable.createSortedAndGroupedRows completed in " + ((timeEnd - timeStart) / 1000) + " seconds");

        newRows = this.insertChildItems(newRows, sorts);

        this._rows = newRows;
        this.totalizeTable(sorts);

        return this._rows;
    }

    // build an array of wijmo rows that are not sorted or grouped 
    createRows(viewRecs: ViewRec[]): Row[] {
        const rows = new Array<Row>();

        viewRecs.forEach((viewRec, i, a) => {
            const row = new Row();
            row.dataItem = viewRec;
            viewRec.rowCreated(row);
            rows.push(row);
        });

        this._rows = rows;

        return this._rows;
    }

}

// pondering removing  any wjGrid refs from ViewTable and just using an interface
export interface GridRow {
    dataItem: any;
}

export interface GridGroupRow extends GridRow {
    level: number;
    isCollapsed: boolean;
}

export class GroupRow extends wjGroupRow implements GridGroupRow {

    parentRow: Row;
    /*
    _setCollapsed(collapsed: boolean) {
        super._setCollapsed(collapsed);
        //this.refreshCollapseState();
    }
    */
    toggleCollapsed(): void {
        this.isCollapsed = !this.isCollapsed;
    }
    /*
    private refreshCollapseState() {

        // Toggle collapsed between states to force update.
        this.isCollapsed = !this.isCollapsed;
        this.isCollapsed = !this.isCollapsed;

        if (this.hasChildren) {
            const range = this.getCellRange();
            for (let i = range.row + 1; i <= range.row2; i++) {
                const childRow = <GroupRow>this.grid.rows[i];
                if (childRow != null)
                    childRow.refreshCollapseState();
                    
            }
        }
    }
    */
}

export class Row extends wjRow  {
    parentRow: Row;
}
