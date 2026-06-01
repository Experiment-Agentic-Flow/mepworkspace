import { cloneDeep } from 'lodash';
import { ViewColumnInfo } from './view-column-info';
import { ViewSortInfo } from './view-sort-info';
import { ViewConditionInfo } from './view-condition-info';
import { GrandTotalRowInfo } from './grand-total-row-info';
import { GroupMode } from './group-mode';

// ViewInfo is like a WInEst Filter

export enum ViewInfoKeys {
  Takeoff = "Takeoff",
  TotalsPage = "TotalsPage",
  WbsItems = "WbsItems",
  ItemTotalsByWbs = "ItemTotalsByWbs",
  TotalsPageLedger = "TotalsPageLedger",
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
  TrimbleSupplied = 3, // what Mala is calling a "TWINE view"
}

export enum ViewInfoType {
  None = "None",
  User = "User",
  Company = "Company",
  Project = "Project",
  TrimbleSupplied = "TrimbleSupplied", // what Mala is calling a "TWINE view"
}

export class ViewOperationData {
  constructor(public operation: string) {}
  // Original view; Rename may change its name
  view: ViewInfo;
  // New view; mainly for Duplicate and SaveAs
  clone: ViewInfo;
}

export interface ViewInfoRowFormattingRule {
  conditions: ViewConditionInfo[];
  matchColumnFieldNames: string[];
  format: string;
}

// something like a WinEst filter
export class ViewInfo {
  static constraints = {
    name: { minLength: 1, maxLength: 100 },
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
  group: string; // possible way for customer to organize into sets of views?  Could used a dotted or slash paths to for a hierarchy?
  readOnly: boolean;
  createdBy: string;
  createdDate: string;
  lastmodifiedDate: string;
  sortsNotUserChangeable: boolean; // Takeoff View will set this to true
  columnsNotUserChangeable: boolean; // probably won't provide a UI for this initially, but we should respect it in the code
  conditionsNotUserChangeable: boolean; // Takeoff View will set this to true

  columns: Array<ViewColumnInfo>;
  sorts: Array<ViewSortInfo>;
  conditions: Array<ViewConditionInfo>;
  grandTotalRowInfo: GrandTotalRowInfo | undefined;
  freezeColumnsFieldName: string;
  changedByUser = false; // the user changed this view info in some way (added a column, change a column format, etc)
  descriptionOrNameFieldName: string; // This is whatever the user decides.  It is the field that gets indented for nested sorts, also the field where "Grand Total" goes on grand total rows
  viewRecTypeId: string;
  defaultNumberFormat: string;
  rowFormattingRules: ViewInfoRowFormattingRule[];

  constructor(
    viewRecTypeId?: string,
    name?: string,
    descriptionOrNameFieldName?: string,
    grandTotalRowInfo?: GrandTotalRowInfo,
    columns?: ViewColumnInfo[],
    sorts?: ViewSortInfo[],
    conditions?: ViewConditionInfo[]
  ) {
    this.viewRecTypeId = viewRecTypeId ? viewRecTypeId : "";
    this.name = name ? name : "";
    this.columns = columns ? columns : [];
    this.sorts = sorts ? sorts : [];
    this.conditions = conditions ? conditions : [];
    this.descriptionOrNameFieldName = descriptionOrNameFieldName ? descriptionOrNameFieldName : "";
    this.grandTotalRowInfo = grandTotalRowInfo;

    this.defaultNumberFormat = "V8"; // when we don't have a format to use, fall back on this.  Note that if using any local-specific formatting on columns, need to change this too

    if (!this.descriptionOrNameFieldName) {
      this.descriptionOrNameFieldName = "description";
    }

    this.grandTotalRowInfo = grandTotalRowInfo;
  }

  static sortsMatch(sorts1: ViewSortInfo[], sorts2: ViewSortInfo[]): boolean {
    if (sorts1.length !== sorts2.length) {
      return false;
    }

    for (let ix = 0; ix < sorts1.length; ++ix) {
      if (!ViewSortInfo.sortsMatch(sorts1[ix], sorts2[ix])) {
        return false;
      }
    }

    return true;
  }

  static conditionsMatch(conditions1: ViewConditionInfo[], conditions2: ViewConditionInfo[]): boolean {
    if (conditions1.length !== conditions2.length) {
      return false;
    }

    for (let ix = 0; ix < conditions1.length; ++ix) {
      if (!ViewConditionInfo.conditionsMatch(conditions1[ix], conditions2[ix])) {
        return false;
      }
    }

    return true;
  }

  static create(type: ViewInfoType, name: string, id: string, key = undefined): ViewInfo {
    const vi = new ViewInfo();
    vi.type = type;
    vi.name = name;
    vi.id = id;
    if (key) {
      vi.key = key;
    }

    return vi;
  }

  static deepClone(view: ViewInfo): ViewInfo {
    // Deep copy from DTO, then shallow copy to clone
    const clone = new ViewInfo();
    Object.assign(clone, cloneDeep(view));

    // lodash cloneDeep may loose type info for child objects, esp. arrays, so restore them w/ shallow copy
    if (clone.columns.length) {
      const tmp1: ViewColumnInfo[] = [];

      clone.columns.forEach((t1) => {
        const c1 = new ViewColumnInfo(t1.fieldName, t1.fieldDisplayName, t1.dataType);
        Object.assign(c1, t1);
        tmp1.push(c1);
      });

      clone.columns = tmp1;
    }

    if (clone.sorts.length) {
      const tmp2: ViewSortInfo[] = [];

      clone.sorts.forEach((t2) => {
        const c2 = new ViewSortInfo(t2.recTypeId, t2.fieldName, t2.fieldDisplayName, t2.dataType);
        Object.assign(c2, t2);
        tmp2.push(c2);
      });

      clone.sorts = tmp2;
    }

    if (clone.conditions.length) {
      const tmp3: ViewConditionInfo[] = [];

      clone.conditions.forEach((t3) => {
        const c3 = new ViewConditionInfo(t3.recTypeId, t3.fieldName, t3.fieldDisplayName, t3.dataType);
        Object.assign(c3, t3);
        // fix broken conditions
        if (c3.setOfValues === undefined) {
          c3.setOfValues = [];
        }
        if (c3["setOfValuesSourceType"]) {
          delete c3["setOfValuesSourceType"];
        }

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
    const clone = ViewInfo.deepClone(view);
    return clone;
  }

  // This name is slightly a lie - we really return the last group sort index + 1.
  // We actually allow "gaps" in the grouping (e.g Sort[0] groups and Sort[2] groups but Sort[1] does not).  We will return 3 because
  // users of this routine don't care about gap's.  They want know how many working recs they need to prepare for grouping, indexed by level.
  get numberOfGroups(): number {
    let groupCount = 0;

    for (let ix = 0; ix < this.sorts.length; ++ix) {
      if (this.sorts[ix].grouping !== GroupMode.None) {
        groupCount = ix + 1;
      }
    }

    return groupCount;
  }

  get numberOfGroupsNoGaps(): number {
    let groupCount = 0;

    for (const sort of this.sorts) {
      if (sort.grouping !== GroupMode.None) {
        groupCount++;
      }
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
  private insertCollectionItem(
    collection: (ViewColumnInfo | ViewSortInfo | ViewConditionInfo)[],
    item: any,
    index: number
  ): boolean {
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
  private removeCollectionItem(
    collection: (ViewColumnInfo | ViewSortInfo | ViewConditionInfo)[],
    index: number
  ): boolean {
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
  private moveCollectionItem(
    collection: (ViewColumnInfo | ViewSortInfo | ViewConditionInfo)[],
    indexFrom: number,
    indexTo: number
  ): boolean {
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

  findInfosForWbsTypes(wbsTypeCodes: string[]): {
    columns: number[];
    sorts: string[];
    conditions: string[];
  } {
    let tokens: string[];
    const infos = { columns: [], sorts: [], conditions: [] };

    wbsTypeCodes.forEach((code) => {
      for (let i = 0; i < this.columns.length; i++) {
        tokens = this.columns[i].fieldName.split(".");
        if (tokens.length === 3 && code === tokens[1]) {
          infos.columns.push(i);
        }
      }
      if (this.sorts.length) {
        this.sorts.forEach((sort) => {
          tokens = sort.fieldName.split(".");
          if (tokens.length === 3 && code === tokens[1]) {
            infos.sorts.push(sort.fieldName);
          }
        });
      }
      if (this.conditions.length) {
        this.conditions.forEach((cond) => {
          tokens = cond.fieldName.split(".");
          if (tokens.length === 3 && code === tokens[1]) {
            infos.conditions.push(cond.fieldName);
          }
        });
      }
    });
    return infos;
  }
}
