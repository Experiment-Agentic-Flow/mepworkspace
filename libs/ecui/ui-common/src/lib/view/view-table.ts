import { GroupMode, ViewSortInfo, ViewConditionInfo, GrandTotalRowInfo, GroupOverrideDescripOrName, CombineLikeItemsInfo } from './view-info'
import { ViewRow, ViewGroupRow, ViewGroupEndRow } from './view-row';
import { ViewRec, ViewRecGroupType, ViewGroupRec } from './view-rec'
import { SortCompare } from "@hcworkspace/ecui/utils-common-model";
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { DataType, SortInfo } from '@hcworkspace/ecui/utils-common-model';
import { TwineException } from "@hcworkspace/ecui/utils-common";
import { FieldPath } from "@hcworkspace/ecui/utils-common";
import { ConditionUtils } from "@hcworkspace/ecui/utils-common";

export enum AddSubtractZero {
    Add = 1,
    Subtract = -1,
    Zero = 0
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

        if (sorts === undefined)
            sorts = [];

        this.numberOfSorts = sorts.length;

        let anyOrderSort = false;

        this.showGrandTotal = grandTotalRowInfo ? grandTotalRowInfo.showGrandTotal : false;
        this.grandTotalAtTop = this.showGrandTotal && grandTotalRowInfo !== undefined && grandTotalRowInfo.showAsFirstRow;

        for (let ix = 0; ix < this.numberOfSorts; ix++) {
            this.sortFieldNames.push(sorts[ix].fieldName);
            if (orderFieldName && sorts[ix].fieldName === orderFieldName) anyOrderSort = true;

            const grouping = sorts[ix].grouping;

            const headings = (grouping === GroupMode.Headings || grouping === GroupMode.HeadingsAndTailTotals);
            this.groupByHeading.push(headings);
            if (headings) this.anyHeads = true;

            const headTotals = grouping === GroupMode.HeadTotals;
            this.groupByHeadTotal.push(headTotals);
            if (headTotals) this.anyHeads = true;

            const tailTotals = (grouping === GroupMode.TailTotals || grouping === GroupMode.HeadingsAndTailTotals);
            this.groupByTailTotal.push(tailTotals);

            if (tailTotals) this.anyTails = true;

            const seperator = sorts[ix].separators;
            this.numberOfSeparators.push(seperator);

            if (seperator)
                this.anySeps = true;
        }

        this.sorts = sorts;
        if (!anyOrderSort && addOrderIfMissing && orderFieldName !== undefined) {
            // add the tiebreaker "order" sort the record implements it
            const sortsPlus: ViewSortInfo[] = sorts.slice(0);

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

// ViewTable creates and manages a sorted grouped table of items.  It expects records sent to it to be
// of type ViewRec.  Once the recs have been added, you can query for a sorted and/or filtered, and/or grouped array of ViewRows

export class ViewTable {
    //private _viewInfoName: string;
    private _viewRecTypeId: string;
    private _viewRecs: ViewRec[]; // the viewRecs to build a set of rows from
    private _rows: ViewRow[] = []; // the rows built from the viewRecs based on a viewInfo
    private _groupRowFactory: (forTotalize: boolean, params: any, optTemplateRec?: ViewRec, viewRecGroupType?: ViewRecGroupType, viewRecGroupData?: object) => ViewGroupRec;  // need something like this to make things record-agnostic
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
    private _rowCreatedNotify: (record: object, row: ViewRow, index?: number, records?: object[], rows?: ViewRow[]) => void;
    private _objectTotalsCompleteNotify: (record: object, row: ViewRow) => void;
    private _objectTotalsAddSubtractZero: (toRec: object, fromRec: object, operation: number) => void;
    private _orderOverride: (toRec: object, fieldName: string, dataType: DataType, value: any) => number;
    private _viewRowCreate: (toRec: object, index: number, allRecs: object[]) => ViewRow;
    // Moved to condition-utils.ts: private _conditionSetOfValues: ViewConditionInfo;

    constructor(viewRecTypeId?: string, items?: ViewRec[], factory?: (forTotalize: boolean, params: any, optTemplateRec?: ViewRec, viewRecGroupType?: ViewRecGroupType, viewGroupRecData?: object) => ViewGroupRec, groupRowFactoryParams?: any) {

        this._viewRecs = items ? items : new Array<ViewRec>();
        this._viewRecTypeId = viewRecTypeId ? viewRecTypeId : "";
        if (factory)
            this._groupRowFactory = factory;
        if (groupRowFactoryParams)
            this._groupRowFactoryParams = groupRowFactoryParams;

        // Moved to condition-utils.ts: this._conditionSetOfValues = new ViewConditionInfo(viewRecTypeId, "", "", DataType.String, ConditionCriteria.EqualTo);
        // Moved to condition-utils.ts: this._conditionSetOfValues.booleanOr = false;
        // Moved to condition-utils.ts: this._conditionSetOfValues.matchCase = true;
        // Moved to condition-utils.ts: this._conditionSetOfValues.not = false;
        this.createRows();
    }

    //filteringService: FilteringService;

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

    public set fieldValueSetter(setter: (rec: object, fieldName: string, value: any) => any) {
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

    public set rowCreatedNotify(callback: (record: object, row: ViewRow, index?: number, records?: object, rows?: ViewRow[]) => void) {
        this._rowCreatedNotify = callback;
    }

   public set orderOverride(callback: (record: object, fieldName: string, dataType: DataType, value: any) => number) {
        this._orderOverride = callback;
    }

   public set viewRowCreate(callback: (toRec: object, index: number, allRecs: object[]) => ViewRow) {
        this._viewRowCreate = callback;
    }

    // user may have more complex totaling rules than just add up a set of fields.  This let user define how to add, subtrtract, and zero out fields
    // The Operation number (enum AddSubtractZero) is as follow: -1 => subtract totals, 0 => zero out totals, 1 => addTotals
    public set objectTotalsAddSubtractZero(totaller: (toRec: object, fromRec: object, operation: number) => void) {
        this._objectTotalsAddSubtractZero = totaller;
    }

    // when a grouping row is done being totaled, user may want to do some final recalc on the object
    public set objectTotalsCompleteNotify(callback: (record: object, row: ViewRow) => void) {
        this._objectTotalsCompleteNotify = callback;
    }

    // if this exists, keep the total of all recs here whenever totals are calculated (setViewRecs() sends in a record to put here for the grid footer row)
    public get viewRecTotals(): ViewGroupRec {
        return this._viewRecTotals;
    }

    public set viewRecTotals(value: ViewGroupRec) {
        this._viewRecTotals = value;
    }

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
        let row: ViewRec = undefined;
        for (let ix = 0; ix < this._rows.length; ++ix) {
            if (this._rows[ix].dataItem.id === id) {
                row = this._rows[ix].dataItem;
                break;
            }
        }
        return row;
    }

    public getRowIndexFromId(id: string): number {
        if (!id.startsWith("@") && id.length < 8) {
            // The actual row index was stored in the id for undoable changes
            // because row ids don't persist.
            return parseInt(id, 10);
        }

       for (let ix = 0; ix < this._rows.length; ++ix) {
            if (this._rows[ix].dataItem.id === id) {
                return ix;
            }
        }
        return -1;
    }

    public setViewRecs(viewRecTypeId: string, viewRecs: ViewRec[], factory?: (forTotalize: boolean, params: any, optTemplateRec?: ViewRec, viewRecGroupType?: ViewRecGroupType, viewRecGroupData?: object) => ViewGroupRec, factoryParams?: any): void {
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
      const indexes = [];
      if (viewRecIds) {
          let index = 0;
          // gather all the indexes of the viewrecs that match any id to delete
          this._viewRecs.forEach(viewRec => {
              if (viewRec && viewRecIds.any(id => id === viewRec.id)) {
                  indexes.push(index);
              }
              ++index;
          });

          //sort them
          indexes.sort((index1, index2) => index1 - index2);

          // go through them backwards and delete the records
          for (let ix = indexes.length; ix; --ix) {
            index = indexes[ix-1];
            this._viewRecs.removeAtIndex(index);
          }

          index = 0;
          indexes.clear();
          // gather all the indexes of the viewrecs that match any id to delete
          this._rows.forEach(row => {
              const viewRec = row.dataItem as ViewRec;
              if (viewRec && viewRecIds.any(id => id === viewRec.id)) {
                  indexes.push(index);
              }
              ++index;
          });

          //sort them
          indexes.sort((index1, index2) => index1 - index2);

          // go through them backwards and delete the rows
          for (let ix = indexes.length; ix; --ix) {
            index = indexes[ix-1];
            this._rows.removeAtIndex(index);
          }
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
    public totalizeTable(sorts: ViewSortInfo[], totalingFieldNames?: string[]) {
        let rowIndex = 0;
        let rowIndexStopAt = -1;

        if ( ! totalingFieldNames)
            totalingFieldNames = this.totalingFieldNames;

        if (!this._groupRowFactory)
            return;

        try {
            const rows = this._rows;
            const numberOfRecs = rows.length;
            const templateItem: ViewRec = numberOfRecs <= 0 ? undefined: rows[0].dataItem;
            const grandWorkingRec = this._groupRowFactory(true, this._groupRowFactoryParams, templateItem, ViewRecGroupType.GrandTotal);//this._groupRowFactory(this._groupRowFactoryParams, templateItem);
            const workingHeadTotalRecs: ViewGroupRec[] = [];
            const workingRecs: ViewGroupRec[] = [];
            const workingAssemblyHeaderRecs: ViewGroupRec[] = [];
            const numberOfGroupLevels = this.getNumberOfGroupLevels(sorts);

            grandWorkingRec.groupType = ViewRecGroupType.GrandTotal;

            for (let ix = 0; ix < sorts.length; ++ix) {
                // create places to hold total for tailtoals records, but not headtoatals cuz we work from top to bottom
                if (sorts[ix].grouping === GroupMode.HeadingsAndTailTotals || sorts[ix].grouping === GroupMode.TailTotals) {
                    workingRecs[ix] = this._groupRowFactory(false, this._groupRowFactoryParams, templateItem, ViewRecGroupType.TailTotal);//this._groupRowFactory(this._groupRowFactoryParams, templateItem);
                    workingRecs[ix].groupType = ViewRecGroupType.TailTotal;
                    workingRecs[ix].level = ix;
                    workingRecs[ix].sorts = sorts;
                }
            }

            // just in case we ever decide to allow the grand total on the top, let us not assume it is last
            let grandTotalRow: ViewGroupRec | undefined;

            for (let ix = 0; ix < numberOfRecs; ++ix) {
                const item: ViewGroupRec = rows[ix].dataItem;
                let groupType = ViewRecGroupType.None;
                if (item && item.hasOwnProperty("groupType")) // TODO: this is not generic enough, needs o be better
                    groupType = item["groupType"];

                rowIndex = ix;

                if (rowIndexStopAt === rowIndex)
                    rowIndexStopAt = -1; // set a breakpoint here

                if (groupType === ViewRecGroupType.None) {
                    for (let ixWork = 0; ixWork < numberOfGroupLevels; ++ixWork) {
                        if (workingRecs[ixWork]) {
                            this.addToTotals(workingRecs[ixWork], item, totalingFieldNames);
                        }
                    }

                    for (let ixWork = 0; ixWork < workingAssemblyHeaderRecs.length; ++ixWork) {
                        if (workingAssemblyHeaderRecs[ixWork]) {
                            this.addToTotals(workingAssemblyHeaderRecs[ixWork], item, totalingFieldNames);
                        }
                    }

                    if (grandWorkingRec) {
                        this.addToTotals(grandWorkingRec, item, totalingFieldNames);
                    }

                } else if (groupType === ViewRecGroupType.Heading) {
                    this.zeroOutTotals(item, totalingFieldNames);
                } else if (item.groupType === ViewRecGroupType.HeadTotal) {
                    const itemLevel = item.level;
                    if (workingRecs[itemLevel] && workingHeadTotalRecs[itemLevel]) {
                        this.copyTotals(workingHeadTotalRecs[itemLevel], workingRecs[itemLevel], totalingFieldNames);
                        this.totalsComplete(workingHeadTotalRecs[itemLevel]);
                    }

                    this.zeroOutTotals(item, totalingFieldNames);
                    workingHeadTotalRecs[itemLevel] = item;
           
                    workingRecs[itemLevel] = this._groupRowFactory(false, this._groupRowFactoryParams, item);
                    workingRecs[itemLevel].groupType = ViewRecGroupType.HeadTotal;
                    workingRecs[itemLevel].level = itemLevel;
                    workingRecs[itemLevel].sorts = sorts;                    
                } else if (item.groupType === ViewRecGroupType.ParentHeader) {
                    const itemLevel = 0;//item.level;

                    this.zeroOutTotals(item, totalingFieldNames);
                    workingAssemblyHeaderRecs[itemLevel] = item;
                } else if (item.groupType === ViewRecGroupType.ParentFooter) {
                    const itemLevel = 0;//item.level;
                    if (workingAssemblyHeaderRecs[itemLevel]) {
                        this.totalsComplete(workingAssemblyHeaderRecs[itemLevel]);
                        workingAssemblyHeaderRecs.splice(0, 1);
                    }
                } else if (item.groupType === ViewRecGroupType.TailTotal) {
                    const itemLevel = item.level;

                    this.copyTotals(item, workingRecs[itemLevel], totalingFieldNames);
                    this.totalsComplete(item);
                    this.zeroOutTotals(workingRecs[itemLevel], totalingFieldNames);
                } else if (item.groupType === ViewRecGroupType.GrandTotal) {
                    grandTotalRow = item;
                }
            }

            for (let ix = 0; ix < numberOfGroupLevels; ++ix) {
                if (workingRecs[ix] && workingRecs[ix].groupType === ViewRecGroupType.HeadTotal)
                    this.totalsComplete(workingRecs[ix]);

                if (workingRecs[ix] && workingHeadTotalRecs[ix]) {
                  this.copyTotals(workingHeadTotalRecs[ix], workingRecs[ix], totalingFieldNames);
                  this.totalsComplete(workingHeadTotalRecs[ix]);
                }
                
            }

            if (grandWorkingRec && grandTotalRow) {
                this.copyTotals(grandTotalRow, grandWorkingRec, totalingFieldNames);
                this.totalsComplete(grandTotalRow);
            }

            if (this.viewRecTotals) {
                this.copyTotals(this.viewRecTotals, grandWorkingRec, totalingFieldNames);
                this.totalsComplete(this.viewRecTotals);
            }
        }
        catch (error)
        {
            TwineException.logException(error);
        }

        rowIndex = 0;
    }

    // This may be used by the status bar to aquire a record with all the totals
    public totalizeViewRecs(totalsOut: ViewGroupRec, viewRecs?: ViewRec[], totalingFieldNames?: string[]): boolean {
        
        if (!this._groupRowFactory)
            return false;

        if (!totalsOut)
            return false;

        if ( ! totalingFieldNames)
            totalingFieldNames = this.totalingFieldNames;

        let success = true;

        if ( ! viewRecs) {
            const dataRows = this._rows.filter(row => ! (row instanceof ViewGroupRow));
            viewRecs = dataRows.map(row => row.dataItem);
        }

        const numberOfRecs = viewRecs.length;
        const temp = this._groupRowFactory(false, this._groupRowFactoryParams, numberOfRecs? viewRecs[0] : undefined);

        temp.groupType = ViewRecGroupType.TailTotal;
        this.clone(temp, totalsOut);
        this.zeroOutTotals(temp, totalingFieldNames);

        for (let ix = 0; ix < numberOfRecs; ++ix) {
            const item: ViewRec = viewRecs[ix];
            this.addToTotals(temp, item, totalingFieldNames);
        }

        this.copyTotals(totalsOut, temp, totalingFieldNames);
        this.totalsComplete(totalsOut);

        return success;
    }

    createSeparatorRow(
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

        let groupRow: ViewGroupRow | ViewRow | undefined;

        try {
            const viewRec = this._groupRowFactory(false, this._groupRowFactoryParams, copyFrom);
            let levelsToCopy = level;
            if (levelsToCopy >= sorts.length)
                levelsToCopy = sorts.length - 1;

            viewRec.groupType = groupType;
            viewRec.level = level;

            if (copyFrom !== undefined) {
                if (groupType === ViewRecGroupType.HeadTotal ||
                    groupType === ViewRecGroupType.TailTotal ||
                    groupType === ViewRecGroupType.Heading) {

                    // a group row needs to contain a copy of all the fields it will display
                    for (let ix = 0; ix <= levelsToCopy; ix++) {
                        const sort = sorts[ix];
                        const fieldName = sort.fieldName;

                        this.copyFieldValue(viewRec, copyFrom, fieldName);

                        let groupDescripOrName: GroupOverrideDescripOrName | undefined;

                        if (groupType === ViewRecGroupType.HeadTotal || groupType === ViewRecGroupType.Heading) {
                            groupDescripOrName = sort.groupHeadDescripOrName;
                        } else if (groupType === ViewRecGroupType.TailTotal) {
                            groupDescripOrName = sort.groupTailDescripOrName;
                        }

                        if (groupDescripOrName) {
                            const fieldNames = FieldUtils.getCurlyKeyFieldNames(groupDescripOrName.display);
                            fieldNames.forEach(fieldName => {
                                this.copyFieldValue(viewRec, copyFrom, fieldName);
                            });

                            let value = FieldUtils.resolveFieldNameCurlyKeys(copyFrom, {getFieldValue: this.getFieldValue}, groupDescripOrName.display, groupDescripOrName.dataType, groupDescripOrName.dataTypeMap);
                            if (groupDescripOrName.displayUnassigned && groupDescripOrName.fieldNameTestUnassigned) {
                                let isUnassigned = false;
                                const valueTest = this.getFieldValue(copyFrom, groupDescripOrName.fieldNameTestUnassigned);
                                isUnassigned = !!valueTest;  // a falsy value is typically "unassigned" 
                                if (groupDescripOrName.truthyValueMeansUnassigned)
                                  isUnassigned = ! isUnassigned; // however, user of the grid might have a case where a truthy value is "unassigned"
                                  
                                if (isUnassigned)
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
                const row = new ViewGroupRow();
                row.level = level;
                row.isCollapsed = false;

                groupRow = row;
            } else {
                const row = new ViewRow();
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
        const viewRec = this._groupRowFactory(false, this._groupRowFactoryParams, optTemplate); //new EstimatingEntity(this._estimate.id, typeId);

        viewRec.groupType = ViewRecGroupType.GrandTotal;

        if (grandTotalRowInfo !== undefined && grandTotalRowInfo.showGrandTotal && grandTotalRowInfo.displayInColumn) {
            const value = grandTotalRowInfo.getRowText(viewRec, { getFieldValue: this.getFieldValue });
            this.setFieldValue(viewRec, grandTotalRowInfo.displayInColumn, value);
        }

        const grandTotalRow = new ViewRow();

        grandTotalRow.dataItem = viewRec;

        if (this._rowCreatedNotify)
            this._rowCreatedNotify(viewRec, grandTotalRow);

        return grandTotalRow;
    }

    private createCombinedItemRow(viewRecCopyFrom: ViewRec, combineLikeItemsInfo: CombineLikeItemsInfo): ViewRow {
        const viewRec = this._groupRowFactory(false, this._groupRowFactoryParams, viewRecCopyFrom, ViewRecGroupType.CombinedTotal, combineLikeItemsInfo);
        viewRec.groupType = ViewRecGroupType.CombinedTotal;
        const combinedItemRow = new ViewRow();

        combinedItemRow.dataItem = viewRec;
        combinedItemRow.combinedLikeItems = [];

        if (this._rowCreatedNotify)
            this._rowCreatedNotify(viewRec, combinedItemRow);

        return combinedItemRow;
    }

    // we support two sets of conditions for the following reason: we want to support user definable conditions, where the user gets
    // to create a condition set via UI, but also internal conditions that are create din code to solve a particular
    // case where including or excluding items is required
    getConditionedViewRecs(viewRecs: ViewRec[], conditions1: ViewConditionInfo[], conditions2: ViewConditionInfo[]): ViewRec[] {
      let numberOfConditions = 0;
      const viewRecsOut: ViewRec[] = [];

      if (conditions1)
          numberOfConditions += conditions1.length;
      else
          conditions1 = [];

      if (conditions2)
          numberOfConditions += conditions2.length;
      else
          conditions2 = [];

      viewRecs.forEach(viewRec => {
          const isDeleted = false;//TODO: viewRec.isDeleted;
          // TODO add notion of viewInfo that can display deleted

          let matchesConditions = !isDeleted;
          if (numberOfConditions) {
              // No need to check lengths because above sets arrays
              if (matchesConditions)
                  matchesConditions = ConditionUtils.recordMatchesConditions(viewRec, conditions1);
              if (matchesConditions)
                  matchesConditions = ConditionUtils.recordMatchesConditions(viewRec, conditions2);
          }

          if (matchesConditions) {
            viewRecsOut.push(viewRec);
          }
      });

      return viewRecsOut;
  }
/*
    public sortRows(rows: ViewRow[], sorts: ViewSortInfo[]): void {
        const timeStart = Date.now();

        if (rows.length)
            rows.sort((elem1, elem2) => this.compare(elem1.dataItem as ViewRec, elem2.dataItem as ViewRec, sorts));

        const timeEndSort = Date.now();
        console.log("ViewTable.sortRows completed in " + ((timeEndSort - timeStart) / 1000) + " secs");
    }
*/
    public sortViewRecsIntoRows(viewRecs: ViewRec[], sorts: ViewSortInfo[]): ViewRow[] {
      const timeStart = Date.now();
      const rows: ViewRow[] = [];
      const groupRows: ViewGroupRow[] = [];

      //make a copy of the array, in case whoever sent it would be unhappy to have it sorted
      viewRecs = viewRecs.slice();

      if (viewRecs.length)
        viewRecs.sort((elem1, elem2) => this.compare(elem1 as ViewRec, elem2 as ViewRec, sorts));

      const timeEndSort = Date.now();
      //console.log("VT.sortRows end: " + ((timeEndSort - timeStart) / 1000) + " secs");
      
      viewRecs.forEach((viewRec, index, all) => {
        let row: ViewRow | ViewGroupRow | ViewGroupEndRow;
      //let parentRow: ViewRow | ViewGroupRow | ViewGroupEndRow;

        if (!this._viewRowCreate) {
            row = new ViewRow();
        } else {
            row = this._viewRowCreate(viewRec, index, all);
            if (row instanceof ViewGroupRow) {
                // Add it to array
                groupRows.push(row);
            } else if (row instanceof ViewGroupEndRow) {
                row.groupHeaderRow = groupRows[row.level];
                if ( ! groupRows[row.level]) {
                  console.log("sortViewRecsIntoRows: failed to find group header row for level:" + row.level + " at index: " + index);
                }else {
                  groupRows[row.level].groupFooterRow = row;
                }
                // Remove it from array
                groupRows.pop();
                //row.parentRow = groupRows[groupRows.length-1]
            } else {
                if (groupRows.length)
                    row.parentRow = groupRows[groupRows.length - 1];
            }
        }

        row.dataItem = viewRec;
        if (this._rowCreatedNotify)
            this._rowCreatedNotify(viewRec, row, index, viewRecs, rows);

        rows.push(row);      
      });
      
      return rows;
  }

    // TODO: Future - this is just some speculative code for handling something like assembly members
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
                        let visible = estimate != undefined ? estimate.testAssemblyShowEnd : false;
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
    static valuesAreDifferent(value1: number | boolean | string, value2:number | boolean | string): boolean {
        let diff = value1 !== value2;

        if (diff) {
            const typeofValue1 = typeof value1;
            const typeofValue2 = typeof value2;

            const missingValue1 = (typeofValue1 === "undefined" || value1 == null);
            const missingValue2 = (typeofValue2 === "undefined" || value2 == null);
            if (missingValue1) {
                if (typeofValue2 === "number")
                    diff = value2 !== 0;
                else if (typeofValue2 === "string")
                    diff = value2 !== "";
                else if (typeofValue2 === "boolean")
                    diff = value2 !== false;
            } else if (missingValue2) {
                if (typeofValue1 === "number")
                    diff = value1 !== 0;
                else if (typeofValue1 === "string")
                    diff = value1 !== "";
                else if (typeofValue1 === "boolean")
                    diff = value1 !== false;
            }
        }

        return diff;
    }

    // Backup for VCIs' setOfValues
    //private checkCondValues: {[fieldName: string]:[string, boolean][]} = {};

    // Take the viewTable's viewRecs and create an array of Row sorted and grouped by the sorts and grandTotalRow settings
    // This is capable of building a table that is identical to what a WinEst filter can show, e.g. sort levels that can be
    // generate no group rows or that can generate Heading, Heading Totals, Tail Totals and optional Separators on any grouped level.
    // NOTE: we support two sets of conditions for the following reason: we want to support user definable conditions, where the user gets
    // to create a condition set via UI, but also internal conditions that are created in code to solve a particular
    // case where including or excluding items is required

    public createSortedAndGroupedRows(sorts: ViewSortInfo[], conditions1: ViewConditionInfo[], conditions2: ViewConditionInfo[], combineLikeItemsInfo?: CombineLikeItemsInfo, grandTotalRowInfo?: GrandTotalRowInfo): ViewRow[] {
        let timeStart = Date.now();
        const viewRecs = this._viewRecs;
        const viewRecTypeId = this._viewRecTypeId;
        const noSorts = sorts === undefined || sorts.length === 0;
        const noConditions = (conditions1 === undefined || conditions1.length === 0) && (conditions2 === undefined || conditions2.length === 0);

        if (viewRecs.length === 0) 
            return [];

        const addOrderField = this._orderFieldName;

        if (noSorts && grandTotalRowInfo === undefined && noConditions && ! addOrderField) {
            let createdRows = this.createRows();

            if (combineLikeItemsInfo?.fieldInfos.length && createdRows.length) {
                createdRows = this.combineLikeItems(createdRows, combineLikeItemsInfo);
            }

            return createdRows;
        }

        const didSeps: boolean[] = [];
        const tableBuild = new TableBuild(viewRecTypeId, sorts, addOrderField, grandTotalRowInfo);
        // TableCreation might create a modified copy of the sort sent in if there is an orderfield
        sorts = tableBuild.sorts;
        sorts.forEach(s => didSeps.push(false));
        
        const numberOfSorts = sorts.length;

        let newRows: ViewRow[] = [];
        try {
            const conditionedViewRecs = this.getConditionedViewRecs(viewRecs, conditions1, conditions2);
            const sortedRows = this.sortViewRecsIntoRows(conditionedViewRecs, sorts);

            timeStart = Date.now();

            if (sortedRows.length === 0)
                tableBuild.showGrandTotal = false; // TODO: decide if this is what we want

            if (!(tableBuild.anyHeads || tableBuild.anyTails || tableBuild.anySeps) || !this._groupRowFactory || sortedRows.length === 0) {
                newRows = sortedRows;
            } else {
                let sortedRowsIndex = 0;
                let viewRecCurrent: ViewRec = sortedRows[sortedRowsIndex].dataItem;
                let viewRecNext: ViewRec | undefined;
                let parentRow: ViewRow | undefined;

                // not sure we will ever support this notion - Grand Total row at the top of the view
                if (tableBuild.showGrandTotal && tableBuild.grandTotalAtTop && grandTotalRowInfo !== undefined) {
                    newRows.push(this.createGrandTotalRow(grandTotalRowInfo, viewRecCurrent));
                }

                // if we are showing headers, we generate the first set of them before we do anything else
                if (tableBuild.anyHeads) {
                    for (let ix = 0; ix < numberOfSorts; ++ix) {
                        if (tableBuild.groupByHeading[ix] || tableBuild.groupByHeadTotal[ix]) {
                            const groupType = tableBuild.groupByHeading[ix] ? ViewRecGroupType.Heading : ViewRecGroupType.HeadTotal;
                            const groupRow = this.createGroupRow(sorts, groupType, ix, viewRecCurrent);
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
                    if (sortedRowsIndex === sortedRows.length - 1) {
                        rowNext = rowCurrent;
                        break;
                    }

                    rowNext = sortedRows[sortedRowsIndex + 1];

                    viewRecCurrent = rowCurrent.dataItem;
                    viewRecNext = rowNext.dataItem;
                    // TODO: FIX! Not sure what should happen in this case.
                    if (viewRecNext === undefined)
                        continue;

                    transition = 0;

                    // Figure out if the current item and the next item are a transition between grouping levels, i.e
                    // if we need to insert one or more group rows between them.  A value greater than 0 indicates
                    // we are transitioning on sort level+1
                    for (let level = 0; level < tableBuild.sortFieldNames.length; ++level) {
                        const fieldName = tableBuild.sortFieldNames[level];
                        const valueCurrent = this.getFieldValue(viewRecCurrent, fieldName);
                        const valueNext = this.getFieldValue(viewRecNext, fieldName);

                        if (ViewTable.valuesAreDifferent(valueCurrent, valueNext)) {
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
                                    const groupType = tableBuild.groupByHeading[headLevel] ? ViewRecGroupType.Heading : ViewRecGroupType.HeadTotal;
                                    if (tableBuild.anySeps) {
                                        if (tableBuild.numberOfSeparators[headLevel] && !didSeps[headLevel]) {
                                            for (let ixSep = 0; ixSep < tableBuild.numberOfSeparators[headLevel]; ++ixSep)
                                                newRows.push(this.createSeparatorRow(sorts, headLevel));
                                        }
                                    }

                                    const groupRow = this.createGroupRow(sorts, groupType, headLevel, viewRecNext);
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

        if (combineLikeItemsInfo?.fieldInfos?.length && newRows?.length) {
            newRows = this.combineLikeItems(newRows, combineLikeItemsInfo);
        }

        this._rows = newRows;
        this.totalizeTable(sorts);

        return this._rows;
    }

    // copy the input sortedRows element one by one into a new array and combine like items as we go
    combineLikeItems(sortedRows: ViewRow[], combineLikeItemsInfo: CombineLikeItemsInfo, totalingFieldNames?: string[]): ViewRow[] {
        const fieldInfos = combineLikeItemsInfo.fieldInfos;
        const newRows: ViewRow[] = [];
        
        if (sortedRows.length === 0)
            return newRows;

        if ( ! totalingFieldNames)
            totalingFieldNames = this.totalingFieldNames;        

        let sortedRowsIndex = 0;

        let lastNewRow = sortedRows[sortedRowsIndex]
        ++sortedRowsIndex;
        newRows.push(lastNewRow);

        while (sortedRowsIndex < sortedRows.length) {
            let viewRecCurrent: ViewRec;
            let viewRecNext: ViewRec | undefined;
            let rowNext: ViewRow | undefined;
    
            rowNext = sortedRows[sortedRowsIndex];

            // Is the last item added to the newRows array a group row that is not a combined item row? Or is the next sortedRow item a group row?
            // If so, we can just copy that next sortedRow item over, no possibility of combining
            if ((lastNewRow.dataItem?.groupType && lastNewRow.dataItem.groupType != ViewRecGroupType.CombinedTotal) || rowNext.dataItem?.groupType) {
                ++sortedRowsIndex;
                lastNewRow = rowNext;
                newRows.push(lastNewRow);                
                continue;
            }

            viewRecCurrent = lastNewRow.combinedLikeItems?.length ? lastNewRow.combinedLikeItems[0].dataItem : lastNewRow.dataItem;
            viewRecNext = rowNext.dataItem;

            let canCombine = true;
            for (let ix = 0; ix < fieldInfos.length; ++ix) {
                const fieldName = fieldInfos[ix].fieldName;
                const valueCurrent = this.getFieldValue(viewRecCurrent, fieldName);
                const valueNext = this.getFieldValue(viewRecNext, fieldName);

                if (ViewTable.valuesAreDifferent(valueCurrent, valueNext)) {
                    canCombine = false;
                    break;
                }
            }

            if (canCombine) {
                if (lastNewRow.dataItem?.groupType === ViewRecGroupType.CombinedTotal) {
                    this.addToTotals(lastNewRow.dataItem, rowNext.dataItem, totalingFieldNames);
                    lastNewRow.combinedLikeItems.push(rowNext);
                } else {
                    const combinedItemRow = this.createCombinedItemRow(lastNewRow.dataItem, combineLikeItemsInfo);
                    combinedItemRow.combinedLikeItems.push(lastNewRow);
                    combinedItemRow.combinedLikeItems.push(rowNext);

                    this.addToTotals(combinedItemRow.dataItem, lastNewRow.dataItem, totalingFieldNames);
                    this.addToTotals(combinedItemRow.dataItem, rowNext.dataItem, totalingFieldNames);

                    newRows.pop();
                    newRows.push(combinedItemRow);
                    lastNewRow = combinedItemRow;
                }
            } else {
                lastNewRow = rowNext;
                newRows.push(lastNewRow);
            }

            ++sortedRowsIndex;
        }

        // now go through the newRows array and for each combined item, do final work on then now that they
        // contain all their children
        newRows.forEach((row) => {
            if (row.dataItem?.groupType === ViewRecGroupType.CombinedTotal) {
                if (combineLikeItemsInfo.prefixFixedFieldName) {
                    const countText = row.combinedLikeItems.length.toString();
                    const prefix = combineLikeItemsInfo.prefixTemplate.replace("2", countText);
                    const firstChildItem = row.combinedLikeItems[0].dataItem;
                    // grab the value of the first child item's prefixFixedFieldName (normally this would the description field)
                    const descripOrName = firstChildItem[combineLikeItemsInfo.prefixFixedFieldName] ?? "";
                    // make the same field on the combine row be the childs value but prefixed with the count
                    row.dataItem[combineLikeItemsInfo.prefixFixedFieldName] = prefix + " " + descripOrName;
                }

                // inform the row that any totaling action is done, so the row can do any internal recalculations
                this.totalsComplete(row.dataItem, row);
            }
        });

        return newRows;
    }

    // build an array of wijmo rows that are not sorted or grouped
    public createRows(): ViewRow[] {
        const rows = new Array<ViewRow>();
        const viewRecs = this._viewRecs;
        viewRecs.forEach((viewRec, index, all) => {
            const row = new ViewRow();
            row.dataItem = viewRec;
            if (this._rowCreatedNotify)
                this._rowCreatedNotify(viewRec, row, index, all, rows);

            rows.push(row);
        });

        this._rows = rows;

        return this._rows;
    }

    // For UT conly
    setRows(rows: ViewRow[]) {
        this._rows = rows;
    }

    setFieldValue(rec: object, fieldName: string, value): any {
        if (this._fieldValueSetter)
            return this._fieldValueSetter(rec, fieldName, value);

        return FieldPath.setValueFromPropertyPath(rec, fieldName, value);
    }

    getFieldValue(rec: object, fieldName: string): any {
        if (this._fieldValueGetter)
            return this._fieldValueGetter(rec, fieldName);

        return FieldPath.getValueFromPropertyPath(rec, fieldName);
    }

    copyFieldValue(rec: object, copyFrom: object, fieldName: string): any  {
        if (this._fieldValueCopier)
            return this._fieldValueCopier(rec, copyFrom, fieldName);

        const value = this.getFieldValue(copyFrom, fieldName);
        return this.setFieldValue(rec, fieldName, value);
    }

    compare(record1: object, record2: object, sortInfos: SortCompare[]): number {
        if (this._objectComparer)
            return this._objectComparer(record1, record2, sortInfos);

        const cmp = FieldUtils.compareFields(record1, record2, sortInfos, this._fieldValueGetter, this._orderOverride);
        return cmp;
    }

    clone(rec: ViewRec, copyFrom: ViewRec): void {
        if (this._cloner) {
            this._cloner(rec, copyFrom);
            return;
        }

        Object.keys(copyFrom).forEach(key => {
            const value = this.getFieldValue(copyFrom, key);
            this.setFieldValue(copyFrom, key, value);
        });
    }

    private addToTotals(toRec: object, fromRec: object, totalingFieldNames: string[]): void {
        if ( ! totalingFieldNames)
            totalingFieldNames = this.totalingFieldNames;

        if (this._objectTotalsAddSubtractZero)
            this._objectTotalsAddSubtractZero(toRec, fromRec, AddSubtractZero.Add);

        if (totalingFieldNames)
            this.addSubtractZeroTotals(totalingFieldNames, toRec, fromRec, AddSubtractZero.Add);
    }

    private zeroOutTotals(toRec: object, totalingFieldNames: string[]): void {
        if ( ! totalingFieldNames)
            totalingFieldNames = this.totalingFieldNames;

        if (this._objectTotalsAddSubtractZero)
            this._objectTotalsAddSubtractZero(toRec, undefined, AddSubtractZero.Zero);
        
        if (totalingFieldNames)
            this.addSubtractZeroTotals(this.totalingFieldNames, toRec, undefined, AddSubtractZero.Zero);
    }

    private copyTotals(toRec: object, fromRec: object, totalingFieldNames: string[]): void {
        if ( ! totalingFieldNames)
            totalingFieldNames = this.totalingFieldNames;
                
        this.zeroOutTotals(toRec, totalingFieldNames);
        this.addToTotals(toRec, fromRec, totalingFieldNames);
    }

    private totalsComplete(rec: object, viewRow?: ViewRow): void {
        if (this._objectTotalsCompleteNotify)
            this._objectTotalsCompleteNotify(rec, viewRow);
    }

    private addSubtractZeroTotals(totalingFieldNames: string[], toRec: object, fromRec: object, mode: AddSubtractZero): void {
        if (totalingFieldNames) {
            totalingFieldNames.forEach(fieldName => {
                this.addSubtractZeroField(toRec, fromRec, mode, fieldName);
            });
        }
    }

    private addSubtractZeroField(toRec: object, fromRec: object, mode: AddSubtractZero, fieldName: string): void {
        if (mode === AddSubtractZero.Zero)
            this.setFieldValue(toRec, fieldName, 0);
        else {
            let fromValue =  this.getFieldValue(fromRec, fieldName);
            let isFromNumber = false;
            if ( ! fromValue) {
                fromValue = 0;
                isFromNumber = true;
            } else {
                const fromType = typeof fromValue;

                isFromNumber = (fromType === "number");

                if ( ! isFromNumber) {
                    fromValue = 0;
                    isFromNumber = true;
                }
            }

            if (isFromNumber) {
                let toVal = this.getFieldValue(toRec, fieldName);

                if ( ! toVal || typeof (toVal) !== "number") {
                    //this.setFieldValue(toRec, fieldName, 0);
                    toVal = 0;
                }

                switch (mode) {
                    case AddSubtractZero.Add:
                        toVal = toVal + fromValue;
                        break;
                    /* TODO: Uncomment when needed
                    case AddSubtractZero.Subtract:
                        toVal = toVal - fromValue;
                        break;*/
                }
                this.setFieldValue(toRec, fieldName, toVal);
            }
        }
    }
}
