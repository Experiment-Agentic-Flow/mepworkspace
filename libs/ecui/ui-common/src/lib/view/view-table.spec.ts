import { ViewTable } from './view-table';
import { ViewRec } from './view-rec.interface';
import { ViewGroupRec, ViewRecGroupType } from './view-group-rec.interface';
import { ViewSortInfo } from './view-sort-info';
import { ViewConditionInfo } from './view-condition-info';
import { ViewColumnInfo } from './view-column-info';
import { GroupOverrideDescripOrName } from './group-override-descrip-or-name';
import { GroupMode } from './group-mode';
import { GrandTotalRowInfo } from './grand-total-row-info';
import { CombineLikeItemsInfo } from './combine-like-items-info';
import { DataType, SortCompare, ConditionCriteria, FieldInfo } from '@hcworkspace/ecui/utils-common-model';
import { ViewRow, ViewGroupRow, ViewGroupEndRow } from './view-row';
import { ConditionUtils, } from '@hcworkspace/ecui/utils-common';
import { TestBed } from '@angular/core/testing';
import { Guid } from 'guid-typescript';

class SimpleGroupRec implements ViewGroupRec {
  constructor(public id: string, public name: string, public quantity: number, public quantity2 = 0) {}

  level: number;
  groupType: ViewRecGroupType;
  sorts: ViewSortInfo[]; // can be used by the record to display group rows the way it wants

  static factory(forTotalize: boolean, params: any, template: object, viewRecGroupType?: ViewRecGroupType, ): SimpleGroupRec {
    // TODO: this is temp code
    const rand = Guid.create().toString();
    const dataItem = new SimpleGroupRec('@' + rand, '', 0);
    dataItem.groupType = viewRecGroupType;

    return dataItem;
  }
}
class SimpleRec implements ViewRec {
  constructor(public id: string, public name?: string, public quantity?: number, public hasCost?: boolean, public quantity2 = 0) {
    this.total = this.quantity;
  }
  total?: number;
}
class SimpleRecHeader extends SimpleRec {
  groupType: ViewRecGroupType = ViewRecGroupType.ParentHeader;

  constructor(public id: string) {
    super(id);
  }
}
class SimpleRecFooter extends SimpleRec {
  groupType: ViewRecGroupType = ViewRecGroupType.ParentFooter;

  constructor(public id: string) {
    super(id);
  }
}

describe('ViewTable', () => {
  let recs: SimpleRec[];
  let sorts: ViewSortInfo[];
  let sortName: ViewSortInfo;
  let sortQuantity: ViewSortInfo;
  let sortQuantityHeadTotals: ViewSortInfo;
  let condQty10: ViewConditionInfo;
  const factory = (forTotalize: boolean, params: any, template: object) => {
    const viewGroupRec: ViewGroupRec = {
      id: 'dummy',
      level: 1,
      groupType: ViewRecGroupType.CombinedTotal,
      sorts: [sortName, sortQuantity]
    };
    return viewGroupRec;
  };
  let viewTable: ViewTable;

  beforeEach(() => {
    jest.resetAllMocks();
    recs = [];
    recs.push({ id: '1', name: 'hello5', quantity: 10, hasCost: true, quantity2: 0 });
    recs.push({ id: '2', name: 'hello4', quantity: 20, hasCost: false, quantity2: 0 });
    recs.push({ id: '3', name: 'hello2', quantity: 10, hasCost: true, quantity2: 0 });
    recs.push({ id: '4', name: 'hello3', quantity: 20, hasCost: false, quantity2: 0 });
    recs.push({ id: '5', name: 'hello1', quantity: 30, hasCost: true, quantity2: 0 });

    condQty10 = new ViewConditionInfo('dummy', 'quantity', 'Quantity', DataType.Number, ConditionCriteria.EqualTo, 10);
    sortName = new ViewSortInfo('dummy', 'name', 'name', DataType.String, GroupMode.TailTotals);
    sortQuantity = new ViewSortInfo('dummy', 'quantity', 'Quantity', DataType.Number, GroupMode.None);
    sortQuantityHeadTotals = new ViewSortInfo('dummy', 'quantity', 'Quantity', DataType.Number, GroupMode.HeadTotals);
    sorts = [];
    viewTable = new ViewTable('dummy', recs, factory, 'test');
    viewTable.setViewRecs('dummy', recs, SimpleGroupRec.factory, '');
  });

  // component creation
  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      expect(viewTable).toBeTruthy();
    });
  });

  // getters
  describe('getViewRecs', () => {
    it('should add records', () => {
      expect(viewTable.getViewRecs().length).toEqual(recs.length);
    });
  });

  // createRows
  describe('createRows', () => {
    it('should create rows when called with current view recs', () => {
      const rows = viewTable.createRows();

      expect(rows.length).toEqual(recs.length);
      expect(rows[0].dataItem).toEqual(recs[0]);
      expect(rows[rows.length - 1].dataItem).toEqual(recs[recs.length - 1]);
    });
  });

  // createSortedAndGroupedRows and related behaviors
  describe('createSortedAndGroupedRows', () => {
    it('should sort rows by string field then number', () => {
      viewTable.rowCreatedNotify = (
        record: object,
        row: ViewRow,
        index?: number,
        records?: object,
        rows?: ViewRow[]
      ) => {};
      let rows = viewTable.createSortedAndGroupedRows(undefined, undefined, undefined);

      viewTable.orderFieldName = 'group';
      const grandInfo = new GrandTotalRowInfo(true, 'any', ' ');
      rows = viewTable.createSortedAndGroupedRows(
        [sortName, sortQuantity],
        [],
        [],
        [],
        undefined,
        grandInfo
      );

      expect(rows.length).toEqual(11);
      expect(rows[0].dataItem.name).toEqual('hello1');

      viewTable.getConditionedViewRecs([], undefined, undefined);
      viewTable.getConditionedViewRecs([], undefined, []);

      grandInfo.showAsFirstRow = true;
      rows = viewTable.createSortedAndGroupedRows(
        [sortName, sortQuantity],
        [],
        [],
        [],
        undefined,
        grandInfo
      );
      expect(rows.length).toEqual(11);
      expect(rows[0].dataItem.groupType).toEqual(ViewRecGroupType.GrandTotal);

      // Catch exception
      jest.spyOn(viewTable, 'getConditionedViewRecs').mockImplementation(() => {
        throw new Error('error');
      });
      viewTable.createSortedAndGroupedRows([sortName], undefined, undefined);
    });

    it('should sort rows by number field then string', () => {
      const rows = viewTable.createSortedAndGroupedRows([sortQuantity, sortName], [], []);

      expect(rows.length).toEqual(10);
      expect(rows[0].dataItem.name).toEqual('hello2');
      expect(rows[8].dataItem.name).toEqual('hello1');
      expect(rows[9].dataItem.name).toEqual('hello4'); // trailing tail total uses last viewRecCurrent from the loop
    });

    it('should apply a condition of qty == 10', () => {
      const rows = viewTable.createSortedAndGroupedRows([sortName], [condQty10], []);

      expect(rows.length).toEqual(4);
      expect(rows[0].dataItem.name).toEqual('hello2');
      expect(rows[2].dataItem.name).toEqual('hello5');
      expect(rows[2].dataItem.quantity).toEqual(10);

      let totalingFieldNames = ['total'];
      viewTable.createSortedAndGroupedRows([sortName], [condQty10], [], totalingFieldNames);

      viewTable.objectTotalsAddSubtractZero = (toRec: object, fromRec: object, operation: number) => {};
      viewTable.createSortedAndGroupedRows([sortName], [condQty10], [], totalingFieldNames);
    });

    it('should create group totals', () => { // COVERAGE_ONLY
      const rows = viewTable.createSortedAndGroupedRows([sortQuantityHeadTotals, sortName], [], []);

      expect(rows).toBeTruthy();

      // more to do
      //expect(rows.length).toEqual(recs.length+1);

      //expect(rows[0].dataItem.quantity).toEqual(90);
    });

    it('should apply conditions', () => {
      const condHello1 = new ViewConditionInfo(
        'dummy',
        'name',
        'Name',
        DataType.String,
        ConditionCriteria.EqualTo,
        'hello1'
      );
      const condHasCost = new ViewConditionInfo(
        'dummy',
        'hasCost',
        'Has Cost',
        DataType.Boolean,
        ConditionCriteria.EqualTo,
        true
      );

      let rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      rows = viewTable.createSortedAndGroupedRows([], [condHello1, condHasCost], []);

      expect(rows.length).toEqual(3);
      expect(rows[0].dataItem.name).toEqual('hello5');

      condHasCost.booleanOr = false;
      rows = viewTable.createSortedAndGroupedRows([], [condHello1, condHasCost], []);
      expect(rows.length).toEqual(1);
    });
  });

  // Condition related tests that exercise createSortedAndGroupedRows
  describe('condition matching', () => {
    it('should filter by boolean conditions when applying conditions', () => {
      const condHasCost = new ViewConditionInfo(
        'dummy',
        'hasCost',
        'Has Cost',
        DataType.Boolean,
        ConditionCriteria.NotEqualTo,
        true
      );

      let rows = viewTable.createSortedAndGroupedRows([], [condHasCost], []);

      expect(rows.length).toEqual(2);

      condHasCost.criteria = ConditionCriteria.IsAssigned;
      rows = viewTable.createSortedAndGroupedRows([], [condHasCost], []);
      expect(rows.length).toEqual(3);
    });

    it('should filter by number conditions when applying conditions', () => {
      condQty10.criteria = ConditionCriteria.LessThan;
      let rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      expect(rows.length).toEqual(0);

      condQty10.criteria = ConditionCriteria.LessThanOrEqualTo;
      rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      expect(rows.length).toEqual(2);

      condQty10.criteria = ConditionCriteria.GreaterThan;
      rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      expect(rows.length).toEqual(3);

      condQty10.criteria = ConditionCriteria.GreaterThanOrEqualTo;
      rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      expect(rows.length).toEqual(5);

      condQty10.criteria = ConditionCriteria.NotEqualTo;
      rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      expect(rows.length).toEqual(3);

      condQty10.criteria = ConditionCriteria.IsAssigned;
      rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      expect(rows.length).toEqual(5);

      condQty10.criteria = ConditionCriteria.Between;
      condQty10.value2 = 30;
      rows = viewTable.createSortedAndGroupedRows([], [condQty10], []);
      expect(rows.length).toEqual(5);
    });

    it('should filter by string conditions when applying conditions', () => {
      const condHello = new ViewConditionInfo('dummy', 'name', 'Name', DataType.String, ConditionCriteria.Contains, 'h');

      let rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(5);

      condHello.criteria = ConditionCriteria.BeginsWith;
      rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(5);

      condHello.criteria = ConditionCriteria.EndsWith;
      condHello.value = '1';
      rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(1);

      condHello.criteria = ConditionCriteria.NotEqualTo;
      condHello.value = 'hello';
      rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(5);

      condHello.criteria = ConditionCriteria.IsAssigned;
      rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(5);

      condHello.criteria = ConditionCriteria.LessThan;
      rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(0);

      condHello.criteria = ConditionCriteria.LessThanOrEqualTo;
      rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(0);

      condHello.criteria = ConditionCriteria.GreaterThan;
      rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(5);

      condHello.criteria = ConditionCriteria.GreaterThanOrEqualTo;
      rows = viewTable.createSortedAndGroupedRows([], [condHello], []);
      expect(rows.length).toEqual(5);
    });
  });

  describe('removeViewRecsByIds with grouping', () => {
    it('should remove records by ids and build grouped rows when using viewRowCreate factory', () => {
      viewTable.removeViewRecsByIds(undefined);
      viewTable.removeViewRecsByIds(['4', '5']);
      expect(viewTable.getViewRecs().length).toBe(3);

      recs = [];
      recs.push(new SimpleRec('1'));
      recs.push(new SimpleRec('2', 'hello5', 10, true));
      recs.push(new SimpleRec('3'));

      viewTable.setViewRecs('dummy', recs, SimpleGroupRec.factory);
      // See EstimateItem.viewRowCreate

      viewTable.viewRowCreate = (toRec: object, index: number, allRecs: object[]) => {
        if (toRec instanceof SimpleRecHeader) {
          return new ViewGroupRow();
        } else if (toRec instanceof SimpleRecFooter) {
          return new ViewGroupEndRow();
        } else {
          return new ViewRow(toRec);
        }
      };

      const col = new ViewColumnInfo('name', 'Name', DataType.String);

      const fieldNameTestUnassigned = col.fieldName;
      const dataTypeMap = {};
      dataTypeMap[col.fieldName] = col.dataType;
      const groupHeadDescripOrName = new GroupOverrideDescripOrName(
        col.fieldName,
        DataType.String,
        '{{' + col.fieldName + '}}',
        'Unassigned',
        fieldNameTestUnassigned,
        false,
        dataTypeMap
      );

      const sort = new ViewSortInfo(
        'dummy',
        col.fieldName,
        col.fieldDisplayName,
        col.dataType,
        GroupMode.HeadTotals,
        groupHeadDescripOrName,
        null,
        null,
        null
      );
      sort.separators = 1;

      const rows = viewTable.createSortedAndGroupedRows([sort], [condQty10], []);
      expect(rows.length).toBeGreaterThan(0);
    });

  });

  describe('valuesAreDifferent', () => {
    it('should return true when one value is null and the other is non-empty', () => {
      expect(ViewTable.valuesAreDifferent(null, 1)).toBeTruthy();
      expect(ViewTable.valuesAreDifferent(null, '1')).toBeTruthy();
      expect(ViewTable.valuesAreDifferent(null, true)).toBeTruthy();

      expect(ViewTable.valuesAreDifferent(1, null)).toBeTruthy();

      expect(ViewTable.valuesAreDifferent(null, 0)).toBeFalsy();
      expect(ViewTable.valuesAreDifferent(null, '')).toBeFalsy();
      expect(ViewTable.valuesAreDifferent(null, false)).toBeFalsy();

      expect(ViewTable.valuesAreDifferent(1, 1)).toBeFalsy();
      expect(ViewTable.valuesAreDifferent('hello', 'hello')).toBeFalsy();
      expect(ViewTable.valuesAreDifferent(true, true)).toBeFalsy();
    });
  });

  // combineLikeItems
  describe('combineLikeItems', () => {
    let recsList = [];
    recsList.push({ id: '0', name: 'hello4', quantity: 0, hasCost: false });
    recsList.push({ id: '1', name: 'hello4', quantity: 1, hasCost: false });
    recsList.push({ id: '2', name: 'hello4', quantity: 2, hasCost: false });

    recsList.push({ id: '3', name: 'hello1', quantity: 3, hasCost: true });

    recsList.push({ id: '4', name: 'hello3', quantity: 4, hasCost: false });

    recsList.push({ id: '5', name: 'hello1', quantity: 5, hasCost: true });

    recsList.push({ id: '6', name: 'hello5', quantity: 6, hasCost: true });
    recsList.push({ id: '7', name: 'hello5', quantity: 7, hasCost: true });

    recsList.push({ id: '8', name: 'hello2', quantity: 8, hasCost: true });
    recsList.push({ id: '9', name: 'hello2', quantity: 9, hasCost: true });

    beforeEach(() => {
      recs = [...recsList];
    });

    it('should work with no rows data', () => {
      let fieldInfos = [new FieldInfo("name", "Name", DataType.String)];
      let totalingFieldNames = ["quantity"];
      let combineLikeItemsInfo = new CombineLikeItemsInfo(fieldInfos, [], "(x 2)", "name");
      expect(viewTable.combineLikeItems([], totalingFieldNames, combineLikeItemsInfo).length).toBe(0);
    });

    it('should work with unsorted data', () => {
      let fieldInfos = [new FieldInfo("name", "Name", DataType.String)];

      let totalingFieldNames = ["quantity"];
      let combineLikeItemsInfo = new CombineLikeItemsInfo(fieldInfos, [], "(x 2)", "name");

      viewTable.setViewRecs('dummy', [], SimpleGroupRec.factory, '');
      let rows = viewTable.createSortedAndGroupedRows([], [], [], totalingFieldNames, combineLikeItemsInfo);
      expect(rows.length).toEqual(0);

      viewTable.setViewRecs('dummy', recs, SimpleGroupRec.factory, '');
      rows = viewTable.createSortedAndGroupedRows([], [], [], totalingFieldNames, combineLikeItemsInfo);

      expect(combineLikeItemsInfo.criteriaFieldInfos.length).toEqual(1);

      expect(rows.length).toEqual(6);
      expect(rows[0].dataItem.name).toEqual('(x 3) hello4');
      expect(rows[0].dataItem.quantity).toEqual(3);
      expect(rows[1].dataItem.name).toEqual('hello1');
      expect(rows[1].dataItem.quantity).toEqual(3);
      expect(rows[2].dataItem.name).toEqual('hello3');
      expect(rows[2].dataItem.quantity).toEqual(4);
      expect(rows[3].dataItem.name).toEqual('hello1');
      expect(rows[3].dataItem.quantity).toEqual(5);
      expect(rows[4].dataItem.name).toEqual('(x 2) hello5');
      expect(rows[4].dataItem.quantity).toEqual(13);
      expect(rows[5].dataItem.name).toEqual('(x 2) hello2');
      expect(rows[5].dataItem.quantity).toEqual(17);
    });

    it('should not fill in name if not requested', () => {
      let fieldInfos = [new FieldInfo("name", "Name", DataType.String)];

      let totalingFieldNames = ["quantity"];
      let combineLikeItemsInfo = new CombineLikeItemsInfo(fieldInfos, [], "(x 2)", "");
      viewTable.setViewRecs('dummy', recs, SimpleGroupRec.factory, '');
      let rows = viewTable.createSortedAndGroupedRows([], [], [], totalingFieldNames, combineLikeItemsInfo);

      expect(combineLikeItemsInfo.criteriaFieldInfos.length).toEqual(1);

      expect(rows.length).toEqual(6);
      expect(rows[0].dataItem.name).toEqual('');
    });

    it('should work with sorted data', () => {
      let fieldInfos = [new FieldInfo("name", "Name", DataType.String)];
      const sort = new ViewSortInfo(
        'dummy',
        "name",
        "Name",
        DataType.String,
        GroupMode.None,
        null,
        null,
        null,
        null
      );

      let totalingFieldNames = ["quantity"];
      let combineLikeItemsInfo = new CombineLikeItemsInfo(fieldInfos, [], "(x 2)", "name");

      viewTable.setViewRecs('dummy', recs, SimpleGroupRec.factory, '');
      let rows = viewTable.createSortedAndGroupedRows([sort], [], [], totalingFieldNames, combineLikeItemsInfo);

      expect(combineLikeItemsInfo.criteriaFieldInfos.length).toEqual(1);

      expect(rows.length).toEqual(5);
      expect(rows[0].dataItem.name).toEqual('(x 2) hello1');
      expect(rows[0].dataItem.quantity).toEqual(8);
      expect(rows[1].dataItem.name).toEqual('(x 2) hello2');
      expect(rows[1].dataItem.quantity).toEqual(17);
      expect(rows[2].dataItem.name).toEqual('hello3');
      expect(rows[2].dataItem.quantity).toEqual(4);
      expect(rows[3].dataItem.name).toEqual('(x 3) hello4');
      expect(rows[3].dataItem.quantity).toEqual(3);
      expect(rows[4].dataItem.name).toEqual('(x 2) hello5');
      expect(rows[4].dataItem.quantity).toEqual(13);
    });

    it('should work with sorted data with headers', () => {
      let fieldInfos = [new FieldInfo("name", "Name", DataType.String)];
      const sort = new ViewSortInfo(
        'dummy',
        "name",
        "Name",
        DataType.String,
        GroupMode.HeadTotals,
        null,
        null,
        null,
        null
      );

      let totalingFieldNames = ["quantity"];
      let combineLikeItemsInfo = new CombineLikeItemsInfo(fieldInfos, [], "(x 2)", "name");

      viewTable.setViewRecs('dummy', recs, SimpleGroupRec.factory, '');
      let rows = viewTable.createSortedAndGroupedRows([sort], [], [], totalingFieldNames, combineLikeItemsInfo);

      expect(combineLikeItemsInfo.criteriaFieldInfos.length).toEqual(1);

      expect(rows.length).toEqual(10);
      expect(rows[1].dataItem.name).toEqual('(x 2) hello1');
      expect(rows[1].dataItem.quantity).toEqual(8);
      expect(rows[3].dataItem.name).toEqual('(x 2) hello2');
      expect(rows[3].dataItem.quantity).toEqual(17);
      expect(rows[5].dataItem.name).toEqual('hello3');
      expect(rows[5].dataItem.quantity).toEqual(4);
      expect(rows[7].dataItem.name).toEqual('(x 3) hello4');
      expect(rows[7].dataItem.quantity).toEqual(3);
      expect(rows[9].dataItem.name).toEqual('(x 2) hello5');
      expect(rows[9].dataItem.quantity).toEqual(13);
    });
  });

  describe('getRowCount', () => {
    it('should return correct row count when accessing rows by index and setting properties', () => {
      const viewTab: ViewTable = new ViewTable('dummy', recs, factory, 'test');
      let getRowCount = viewTab.getRowCount();
      expect(getRowCount).toEqual(5);
      expect(viewTable.getRowIndexFromId('1')).toBe(1); // short id (< 8 chars) is parsed as integer
      expect(viewTable.getRowIndexFromId('0')).toBe(0); // short id parsed as integer
      expect(viewTable.getRowIndexFromId('999999999')).toBe(-1); // long id not found returns -1

      const createNotify = (record: object, row: ViewRow) => {};

      viewTable.objectComparer = null;
      viewTable.objectCloner = undefined;
      viewTable.rowCreatedNotify = createNotify;
      viewTable.objectTotalsAddSubtractZero = undefined;

      getRowCount = viewTable.getRowCount();
      expect(getRowCount).toEqual(5);

      viewTable.addToViewRecs('', undefined);
      viewTable.addToViewRecs('', []);
      let indexValue = viewTable.getViewRecByIndex(0);
      expect(indexValue).toEqual(Object({ id: '1', name: 'hello5', quantity: 10, hasCost: true, quantity2: 0 }));

      indexValue = viewTable.getViewRecByIndex(-1);
      expect(indexValue).toBeUndefined();

      const t2 = new ViewTable('dummy', undefined, undefined, '');
      expect(t2.getRowCount()).toEqual(0);
    });

  });

  describe('removeViewRecsByIds with separators', () => {
    it('should remove records by ids and build grouped rows when using viewRowCreate factory', () => {
      viewTable.removeViewRecsByIds(undefined);
      viewTable.removeViewRecsByIds(['4', '5']);
      expect(viewTable.getViewRecs().length).toBe(3);

      recs = [];
      recs.push(new SimpleRec('1'));
      recs.push(new SimpleRec('2', 'hello5', 10, true));
      recs.push(new SimpleRec('3'));

      viewTable.setViewRecs('dummy', recs, SimpleGroupRec.factory);
      // See EstimateItem.viewRowCreate

      viewTable.viewRowCreate = (toRec: object, index: number, allRecs: object[]) => {
        if (toRec instanceof SimpleRecHeader) {
          return new ViewGroupRow();
        } else if (toRec instanceof SimpleRecFooter) {
          return new ViewGroupEndRow();
        } else {
          return new ViewRow(toRec);
        }
      };

      const col = new ViewColumnInfo('name', 'Name', DataType.String);

      const fieldNameTestUnassigned = col.fieldName;
      const dataTypeMap = {};
      dataTypeMap[col.fieldName] = col.dataType;
      const groupHeadDescripOrName = new GroupOverrideDescripOrName(
        col.fieldName,
        DataType.String,
        '{{' + col.fieldName + '}}',
        'Unassigned',
        fieldNameTestUnassigned,
        false,
        dataTypeMap
      );

      const sort = new ViewSortInfo(
        'dummy',
        col.fieldName,
        col.fieldDisplayName,
        col.dataType,
        GroupMode.HeadTotals,
        groupHeadDescripOrName,
        null,
        null,
        null
      );
      sort.separators = 1;

      const rows = viewTable.createSortedAndGroupedRows([sort], [condQty10], []);
      expect(rows.length).toBeGreaterThan(0);
    });

  });

  describe('utilities and setters', () => {
    it('should handle row creation and field operations when using various setters', () => {
      expect(ViewTable.valuesAreDifferent(null, 1)).toBeTruthy();
      expect(ViewTable.valuesAreDifferent(null, '1')).toBeTruthy();
      expect(ViewTable.valuesAreDifferent(null, true)).toBeTruthy();

      expect(ViewTable.valuesAreDifferent(1, null)).toBeTruthy();
      expect(ViewTable.valuesAreDifferent('1', null)).toBeTruthy();
      expect(ViewTable.valuesAreDifferent(true, null)).toBeTruthy();
      expect(ViewTable.valuesAreDifferent(true, null)).toBeTruthy();

      viewTable.rowCreatedNotify = (
        record: object,
        row: ViewRow,
        index?: number,
        records?: object,
        rows?: ViewRow[]
      ) => {};
      viewTable.createRows();

      viewTable.objectComparer = (record: ViewRec, toViewRec: ViewRec, sortInfos: SortCompare[]) =>
        record.id.localeCompare(toViewRec.id);
      expect(viewTable.compare(recs[0], recs[1], [sortName])).toBeLessThan(0);
      expect(viewTable.compare(recs[1], recs[0], [sortName])).toBeGreaterThan(0);

      viewTable.fieldValueGetter = (rec: object, fieldName: string) => rec[fieldName];
      expect(viewTable.getFieldValue(recs[0], 'name')).toBe('hello5');

      viewTable.fieldValueSetter = (rec: object, fieldName: string, value: any) => (rec[fieldName] = value);
      viewTable.setFieldValue(recs[0], 'name', 'name1');
      expect(recs[0].name).toBe('name1');

      viewTable.fieldValueCopier = (rec: object, copyFrom: object, fieldName: string) => {};
      viewTable.copyFieldValue(recs[0], recs[1], 'name');
      expect(recs[0].name).toBe('name1'); // no-op copier leaves the value unchanged

      expect(viewTable.getRowByIndex(0)).toBeDefined();
      expect(viewTable.getRowByIndex(0).dataItem.id).toBe('1');
      viewTable.addToViewRecs('', [{ id: '6' }]);

      // createGroupRow catch clause
      viewTable.rowCreatedNotify = (
        record: object,
        row: ViewRow,
        index?: number,
        records?: object,
        rows?: ViewRow[]
      ) => {
        throw 'error'
      };
      viewTable.createSeparatorRow([sortName], 1);
    });

  });

  describe('ConditionUtils integration', () => {
    it('should return false when record does not match set of values condition', () => {
      condQty10.criteria = ConditionCriteria.InSetOfValues;
      condQty10.setOfValues = [1, 2, 3, 4, 5];
      const result = ConditionUtils.recordMatchesConditions(recs[0], [condQty10]);
      expect(result).toBeFalsy();
    });

  });

  describe('getViewRecById', () => {
    it('should return view rec when searching by id', () => {
      const viewRow = new ViewRow();
      expect(viewRow.isGroupRow).toBeFalsy();
      expect(viewTable.getViewRecById('1')).toEqual(Object({ id: '1', name: 'hello5', quantity: 10, hasCost: true, quantity2: 0 }));
      expect(viewTable.getViewRecById('0')).toBeUndefined();
    });
  });

  // totalizeViewRecs
  describe('totalizeViewRecs', () => {
    const item1 = new SimpleRec("1", "name1", 100, false, 10);
    const item2 = new SimpleRec("2", "name2", 200, false, 20);
    const item3 = new SimpleRec("2", "name3", 300, false, 30);
    const itemOut = new SimpleGroupRec("2", "nameOut", 0);
    const totalingFieldNames = ["quantity"];

    beforeEach(() => {
      itemOut.quantity = 0;
      itemOut.quantity2 = 0;
    });

    it('should use totalingFieldNames assigned to viewTable', () => {
      viewTable.totalizeViewRecs(itemOut, [item1, item2, item3], totalingFieldNames);
      expect(itemOut.quantity).toBe(600);
      expect(itemOut.quantity2).toBe(0);
    });

    it('should use totalingFieldNames passed in', () => {
      let totalingFieldNames = ["quantity2"];
      viewTable.totalizeViewRecs(itemOut, [item1, item2, item3], totalingFieldNames);
      expect(itemOut.quantity).toBe(0);
      expect(itemOut.quantity2).toBe(60);
    });

    it('should totalize view recs and return false when record does not match condition type', () => {
      const totalingFieldNames = ["quantity"];
      viewTable.objectTotalsCompleteNotify = (record: object, row: ViewRow, rowData: object) => {};

      viewTable.totalizeViewRecs({
        id: 'dummy',
        level: 1,
        groupType: ViewRecGroupType.CombinedTotal,
        sorts: [sortName, sortQuantity]
      },
      viewTable.getViewRecs(),
      totalingFieldNames
      );

      condQty10.dataType = DataType.Object;
      condQty10.criteria = ConditionCriteria.IsAssigned;
      let result = ConditionUtils.recordMatchesCondition(undefined, condQty10);
      expect(result).toBeFalsy();

      condQty10.dataType = DataType.Date;
      result = ConditionUtils.recordMatchesCondition(undefined, condQty10);
      expect(result).toBeFalsy();

      condQty10.dataType = DataType.Array;
      result = ConditionUtils.recordMatchesCondition(undefined, condQty10);
      expect(result).toBeFalsy();

      condQty10.not = true;
      result = ConditionUtils.recordMatchesCondition(undefined, condQty10);
      expect(result).toBeFalsy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
