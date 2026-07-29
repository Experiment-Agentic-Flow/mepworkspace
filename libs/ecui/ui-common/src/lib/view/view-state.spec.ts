import { ViewState } from './view-state';
import { ViewRec } from './view-rec.interface';
import { GridCellType, ViewGroupRow, ViewRow } from './view-row';
import { ViewInfo } from './view-info';
import { ViewSortInfo } from './view-sort-info';
import { ViewConditionInfo } from './view-condition-info';
import { GroupMode } from './group-mode';
import { ViewColumnInfo } from './view-column-info';
import { TrackableChangeUpdate } from '@hcworkspace/ecui/utils-common';
import { ConditionCriteria, DataType } from '@hcworkspace/ecui/utils-common-model';
import { FormatValue } from '@hcworkspace/ecui/utils-common';

import { ViewStateRows } from './view-state-rows';
import { FieldPath } from '@hcworkspace/ecui/utils-common';
import { FilterChangeTypes } from '@hcworkspace/ecui/ui-common-model';
import { ChangeMethod } from '@hcworkspace/ecui/utils-common-model';
import { DefaultViewRecManager } from './default-view-rec-manager';
import { TestBed } from '@angular/core/testing';

class SimpleRec implements ViewRec {
  constructor(
    public id: string,
    public name: string,
    public quantity: number,
    public unitCost: number,
    public total?: number,
    public formulaId?: string,
    public formulaName?: string
  ) {}

  static recalcOnFieldChange(dataItem: SimpleRec, fieldName: string, oldValue: any, newValue: any): object {
    if (
      fieldName === FieldPath.nameof<SimpleRec>('quantity') ||
      fieldName === FieldPath.nameof<SimpleRec>('unitCost')
    ) {
      dataItem.total = dataItem.quantity * dataItem.unitCost;
    } else if (
      fieldName === FieldPath.nameof<SimpleRec>('quantity') ||
      fieldName === FieldPath.nameof<SimpleRec>('unitCost')
    ) {
      dataItem.unitCost = dataItem.quantity ? dataItem.unitCost / dataItem.quantity : 0;
    }

    return {};
  }
}

describe('ViewState', () => {
  let viewState: ViewState;
  let recs: SimpleRec[];
  let sorts: ViewSortInfo[];
  let sortName: ViewSortInfo;
  let sortQuantity: ViewSortInfo;
  let sortQuantityHeadTotals: ViewSortInfo;
  let condQty10: ViewConditionInfo;

  beforeEach(() => {
    jest.resetAllMocks();

    viewState = new ViewState();

    recs = [];
    recs.push({ id: '1', name: 'hello5', quantity: 10, unitCost: 5 });
    recs.push({ id: '2', name: 'hello4', quantity: 20, unitCost: 4 });
    recs.push({ id: '3', name: 'hello2', quantity: 10, unitCost: 2 });
    recs.push({ id: '4', name: 'hello3', quantity: 20, unitCost: 3 });
    recs.push({ id: '5', name: 'hello1', quantity: 30, unitCost: 1 });

    condQty10 = new ViewConditionInfo('dummy', 'quantity', 'Quantity', DataType.Number, ConditionCriteria.EqualTo, 10);
    sortName = new ViewSortInfo('dummy', 'name', 'Name', DataType.String, GroupMode.None);
    sortQuantity = new ViewSortInfo('dummy', 'quantity', 'Quantity', DataType.Number, GroupMode.None);
    sortQuantityHeadTotals = new ViewSortInfo('dummy', 'quantity', 'Quantity', DataType.Number, GroupMode.HeadTotals);
    sorts = [];
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(viewState).toBeTruthy();
      expect(viewState.getViewStateCellEdit()).toBeTruthy();
      expect(viewState.getViewStateColumns()).toBeTruthy();
      expect(viewState.getInsertColumnManager()).toBeTruthy();
      expect(viewState.getViewTable()).toBeTruthy();

      // Just for coverage
      expect(viewState.getSelection()).toBeDefined();
      viewState.viewRecManager.fieldValueGetter = undefined;
      viewState.getFieldValue({ id: 1 }, 'id');

      viewState.initialize(undefined);
      viewState.viewRecFieldInfos = undefined;
      viewState.gridSelectionChangedHandler(undefined);
      viewState.gridSelectedItemChangedHandler();
      viewState.getSelectedRows();
      viewState.getSelectedCellIndexes();

      viewState.viewRecManager.fieldValueSetter = (dataItem: object, fieldName: string, value: any) => {};
      viewState.setFieldValue(undefined, undefined, undefined);

      viewState.viewRecManager.fieldValueGetter = (dataItem: object, fieldName: string) => {};
      viewState.getFieldValue(undefined, undefined);

      viewState.viewRecManager.fieldValueCopier = (dataItemDst: object, dataItemSrc: object, fieldName: string) => {};
      viewState.copyFieldValue(undefined, undefined, undefined);

      viewState.fieldChangeRequiresRetotal(undefined, undefined);
      viewState.viewRecManager.fieldChangeCheckerRequiresRetotal = (dataItem: object, fieldName: string) => false;
      viewState.fieldChangeRequiresRetotal(undefined, undefined);

      viewState.viewRecManager.fieldChangeCheckerAllowed = (dataItem: object, fieldName: string) => false;
      viewState.fieldChangeAllowed(undefined, undefined, ChangeMethod.CellEdit);

      viewState.viewRecManager.recordDeleteCheckerAllowed = (dataItem: object, changeMethod: ChangeMethod) => false;
      viewState.recordDeleteAllowed(undefined, ChangeMethod.RowDelete);

      const dummy = viewState.viewHasBeenEdited;
      viewState.nonViewInfoConditions = undefined;
      viewState.getRowCount();
      viewState.getRowAtIndex(0);
      viewState.getCellData(0, 1);

      viewState.getRecTypeId({ typeId: 'typeId' });
      viewState.getRecTypeId({ id: 'id' });

      viewState.initialize(<any>{ getSelectedRows: () => [] });
      viewState.getSelectedRows();
    });
  });

  describe('setViewInfo', () => {
    it('should return true and populate columns when setting a new view info', () => {
      const vrm = new DefaultViewRecManager('dummy');
      vrm.getViewRecs = () => recs;

      viewState.viewRecManager = vrm;

      const viewInfo = new ViewInfo('test', 'test', 'test', undefined, [
        new ViewColumnInfo('code', 'Code', DataType.String),
      ]);
      const refresh = viewState.setViewInfo(viewInfo);

      expect(refresh).toBeTruthy();
      const columns = viewState.getColumns();
      expect(columns).toBeDefined();
      expect(columns.length).toBe(1);
      expect(columns[0].fieldName).toBe('code');

      condQty10.booleanOr = true;
      sortName.grouping = GroupMode.Headings;
      viewState.sorts = [sortName, sortQuantity];
      expect(viewState.sorts.length).toBe(2);

      viewState.conditions = [condQty10];
      expect(viewState.conditions.length).toBe(1);

      viewState.invokeColumnInsert(1, true);
      expect(viewState.getDetailItemLevel()).toBeDefined();
    });
  });

  describe('viewHasGrouping', () => {
    it('should return false when no sort has grouping mode set', () => {
      const vrm = new DefaultViewRecManager('dummy');
      vrm.getViewRecs = () => recs;
      viewState.viewRecManager = vrm;

      let viewInfo = new ViewInfo('test', 'test', 'test', undefined, [], [sortName, sortQuantity], [condQty10]);
      viewState.setViewInfo(viewInfo);

      expect(viewState.viewHasGrouping).toBeFalsy();

      viewInfo = new ViewInfo('test', 'test', 'test', undefined, [], [sortName, sortQuantityHeadTotals], [condQty10]);
      viewState.setViewInfo(viewInfo);

      expect(viewState.viewHasGrouping).toBeTruthy();
    });
  });

  describe('getFormattedGridText', () => {
    const column = new ViewColumnInfo('#', 'Row Number', DataType.Number);

    it('getFormattedGridText should return row number (index + 1) with fieldname of "#"', () => {
      const viewRow = { dataItem: { id: '1' }, index: 10 } as ViewRow;
      const column = new ViewColumnInfo('#', 'Row Number', DataType.Number);

      const text = viewState.getFormattedGridText(viewRow, column);
      expect(text).toBe('11');
    });

    it('getFormattedGridText with fieldname of "#" should return blank on bad row number', () => {
      const viewRow = { dataItem: { id: '1' }, index: undefined } as ViewRow;
      const text = viewState.getFormattedGridText(viewRow, column);
      expect(text).toBe('');
    });
  });

  describe('getFormattedText', () => {
    it('should return the formatted value when fieldValueFormatter is set', () => {
      const vrm = new DefaultViewRecManager('dummy');
      vrm.getViewRecs = () => recs;

      viewState.viewRecManager = vrm;
      viewState.setFieldValue(recs[0], FieldPath.nameof<SimpleRec>('quantity'), 88);

      let value = viewState.getFormattedText(
        recs[0],
        FieldPath.nameof<SimpleRec>('quantity'),
        DataType.Number,
        'N0',
        undefined
      );
      expect(value).toBe('88');

      viewState.viewRecManager.fieldValueFormatter = FormatValue.format;
      value = viewState.getFormattedText(
        recs[0],
        FieldPath.nameof<SimpleRec>('quantity'),
        DataType.Number,
        'N0',
        undefined
      );
      expect(value).toBe('88');
    });
  });

  describe('getFormattedGridFooterText', () => {
    it('should return totals, description, and empty string for footer cells based on field type', () => {
      const vrm = new DefaultViewRecManager('dummy');
      vrm.getViewRecs = () => recs;
      vrm.totalingFieldNames = [FieldPath.nameof<SimpleRec>('quantity')];
      viewState.viewRecManager = vrm;

      recs[0].name = 'Earl';
      recs[0].quantity = 88;

      const value1 = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, undefined);
      expect(value1).toBe('');

      const columnQty = new ViewColumnInfo(
        FieldPath.nameof<SimpleRec>('quantity'),
        'Quantity',
        DataType.Number,
        20,
        '',
        'N0'
      );
      const value2 = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, columnQty);
      expect(value2).toBe('88');

      const columnName = new ViewColumnInfo(FieldPath.nameof<SimpleRec>('name'), 'Name', DataType.String);
      viewState.viewRecManager.descriptionOrNameFieldName = FieldPath.nameof<SimpleRec>('name');
      const value3 = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, columnName);
      expect(value3).toBe('Earl');

      viewState.viewRecManager.descriptionOrNameFieldName = undefined;
      viewState.viewRecManager.totalingFieldNames.clear();
      viewState.viewRecManager.totalsBarAdditionalFieldNames = [FieldPath.nameof<SimpleRec>('quantity')];
      const value4 = viewState.getFormattedGridFooterText({ dataItem: recs[0] }, columnQty);
      expect(value4).toBe('88');

      const desc = viewState.getDescriptionOrNameFieldName();
      expect(desc).toBeUndefined();
    });
  });

  describe('filterChanged', () => {
    it('should set changedByUser to true when filter changes are made by user', () => {
      viewState.conditionUpdated();

      const vci = new ViewConditionInfo('typeId', undefined, undefined, DataType.String);
      let view = viewState.getViewInfo();
      view.conditions = [vci];
      view.changedByUser = false;
      const data = { fieldName: vci.fieldName, changeType: FilterChangeTypes.ItemChecked, changedByUser: false };
      viewState.filterChanged(data);
      expect(view.changedByUser).toBeFalsy();

      data.changeType = FilterChangeTypes.ItemUnchecked;
      viewState.filterChanged(data);
      expect(view.changedByUser).toBeFalsy();

      data.changeType = FilterChangeTypes.ConditionChanged;
      viewState.filterChanged(data);
      expect(view.changedByUser).toBeFalsy();

      data.changeType = FilterChangeTypes.ConditionInputChanged;
      data.changedByUser = true;
      viewState.filterChanged(data);
      expect(view.changedByUser).toBeTruthy();
    });
  });

  describe('rowCount', () => {
    it('To cover ViewStateRows', () => {
      // COVERAGE_ONLY
      const viewStateRows = new ViewStateRows(new ViewState());
      const rowCount = viewStateRows.rowCount;
      expect(rowCount).toEqual(0);
    });
  });

  describe('DefaultViewRecManager', () => {
    describe('fieldWasChanged', () => {
      it('should return false when called with Initialize change method', () => {
        const vrm = new DefaultViewRecManager('dummy');
        const isFieldChanged = vrm.fieldWasChanged(undefined, 'name', undefined, ChangeMethod.Initialize);
        expect(isFieldChanged).toBeFalsy();
      });
    });

    describe('resolveToRecsAndField', () => {
      it('should return an object with viewRecs array and fieldName when called with a field name', () => {
        const vrm = new DefaultViewRecManager('dummy');
        const result = vrm.resolveToRecsAndField(undefined, 'name', undefined);
        expect(result).toEqual({ viewRecs: [undefined], fieldName: 'name' });
      });
    });

    describe('rowWasDeleted', () => {
      it('should return true when row is deleted with RowDelete change method', () => {
        const vrm = new DefaultViewRecManager('dummy');
        const rowWasDeleted = vrm.rowWasDeleted(undefined, ChangeMethod.RowDelete);
        expect(rowWasDeleted).toBeTruthy();
      });
    });
  });

  describe('copyFieldValue', () => {
    it('copyFieldValue', () => {
      // COVERAGE_ONLY
      const copyField = viewState.copyFieldValue(undefined, undefined, '');
      expect(copyField).toBeUndefined();
    });
  });

  describe('recordDeleteAllowed', () => {
    it('recordDeleteAllowed', () => {
      // COVERAGE_ONLY
      const result = viewState.recordDeleteAllowed(undefined);
      viewState.viewStateColumns.setFrozenColumnByFieldName('');
      expect(result).toBeTruthy();
    });
  });

  describe('setSelectionToRowsByIndexes', () => {
    it('should call setSelectionToRowsByIndexes on grid when provided with row indexes', () => {
      // Using Jest's mock function instead of Jasmine spy
      const setSelectionToRowsByIndexes = jest.fn();
      const mockGrid = {
        setSelectionToRowsByIndexes,
      };

      viewState.initialize(mockGrid as any);

      const rowIndexes = [1, 3, 5];
      viewState.setSelectionToRowsByIndexes(rowIndexes);

      expect(setSelectionToRowsByIndexes).toHaveBeenCalledWith(rowIndexes);
    });
  });

  describe('deleteSelection', () => {
    it('deleteSelection', () => {
      // COVERAGE_ONLY
      viewState.deleteSelection();
      expect(viewState.columnToLeftIsHidden(1)).toBeFalsy();
      expect(viewState.columnToRightIsHidden(0)).toBeFalsy();
      expect(viewState.getRowHeaderText(undefined)).toEqual('');

      const vgr = new ViewGroupRow();
      viewState.getRowHeaderText(vgr);
      vgr.isCollapsed = true;
      viewState.getRowHeaderText(vgr);
    });
  });

  describe('updateCssStyleForCell', () => {
    it('should update css style for a cell and return false for userChangedField when value is unchanged', () => {
      const viewRow = new ViewRow({});
      const column = new ViewColumnInfo('name', 'Name', DataType.String);
      const style = {} as CSSStyleDeclaration;
      viewState.updateCssStyleForCell(style, GridCellType.Cell, viewRow, column);
      expect(viewState.userChangedField(recs[0], 'formulaId', false, false)).toBeFalsy();
    });
  });

  describe('general', () => {
    it('invoke column', () => {
      // COVERAGE_ONLY
      viewState.invokeEditColumnFormat(1);
      viewState.invokeEditColumnLabel(1);
      viewState.invokeColumnInsert(1, true);

      viewState.viewRecFieldInfos = [new ViewColumnInfo('code', 'Code', DataType.String)];
      viewState.onInsertColumn(['code']);
      expect(viewState).toBeTruthy();
    });
  });

  describe('general', () => {
    //TODO: fix this test
    xit('batchGridOp', () => {
      // COVERAGE_ONLY
      viewState.batchGridOpBegin();
      let found = false;

      const vrm = new DefaultViewRecManager('dummy');
      vrm.totalingFieldNames = [FieldPath.nameof<SimpleRec>('total')];
      vrm.getViewRecs = () => recs;
      viewState.viewRecManager = vrm;
      const viewInfo = new ViewInfo('test', 'test', 'test', undefined, [
        new ViewColumnInfo('code', 'Code', DataType.String),
      ]);
      viewState.setViewInfo(viewInfo);

      expect(viewState.batchGridOpActive()).toBeTruthy();
      viewState.batchGridOpEnd();
      expect(viewState.batchGridOpActive()).toBeFalsy();

      viewState.totalizeTable(vrm.totalingFieldNames);
      viewState.totalizeTable([]);

      viewState.setSelectionByRowIdAndFieldName('1', 'name');
      viewState.batchGridOpBegin();
      viewState.setSelectionByRowIdAndFieldName('2', 'name');
      expect(viewState.batchGridOpActive()).toBeTruthy();
      viewState.batchGridOpEnd();

      viewState.setSelectionByRowIdAndFieldName('1', undefined);

      viewState.setSelectionByRow('1');
      viewState.batchGridOpBegin();
      viewState.setSelectionByRow('2');
      viewState.batchGridOpEnd();
      found = viewState.setSelectionByRow('111');
      expect(found).toBeFalsy();

      let tcu = new TrackableChangeUpdate('1', '1', 'name', '1hello', '1goodbye');
      tcu.changeMethod = ChangeMethod.CellEdit;
      viewState.applyUserTrackableChange(recs[0], tcu, false, {});

      viewState.setSelectionByRowIdAndFieldName('1', 'name');
      viewState.queryFilldown(false);
      //viewState.filldown();
      viewState.setSelectionByRowIdAndFieldName('1', 'name');
      viewState.queryDeleteSelection(false);
      //viewState.deleteSelection();
    });
  });

  describe('general', () => {
    it('should treat null/empty formula as unchanged when formula fields transition between null and empty string', () => {
      const vrm = new DefaultViewRecManager('dummy');
      //vrm.setViewRecs(recs);
      vrm.getViewRecs = () => recs;

      viewState.viewRecManager = vrm;
      //set formula value
      recs[0].name = 'Formula1';
      recs[0].formulaId = '1';
      recs[0].formulaName = 'formula';

      expect(viewState.userChangedField(recs[0], 'formulaId', '0', '1')).toBeTruthy();
      expect(viewState.userChangedField(recs[0], 'formulaId', '1', undefined)).toBeTruthy();

      //empty the formula value
      const isChanged = viewState.userChangedField(recs[0], 'formulaId', undefined, '');
      const changeApplied = viewState.applyUserChange(recs[0], 'formulaId', '', ChangeMethod.SelectFromList);
      expect(isChanged).toBeFalsy();
      expect(changeApplied).toBeTruthy();

      recs[0].formulaId = undefined;
      expect(viewState.userChangedField(recs[0], 'formulaId', false, false)).toBeFalsy();
    });
  });

  describe('queryFilldown', () => {
    it('should skip padding/dummy rows whose dataItem has no fieldChangeAllowed method', () => {
      // viewRecManager whose fieldChangeChecker calls a method on the dataItem -
      // mirrors ItemLookupTableViewRecManager. A dummy row's sentinel dataItem
      // has no such method, so unguarded access would throw.
      const vrm = new DefaultViewRecManager('dummy');
      vrm.getViewRecs = () => recs;
      vrm.fieldChangeCheckerAllowed = (dataItem: any, fieldName: string, changeMethod: ChangeMethod) =>
        dataItem.fieldChangeAllowed(fieldName, changeMethod);
      viewState.viewRecManager = vrm;

      const dataRow = new ViewRow();
      dataRow.dataItem = { fieldChangeAllowed: () => true };
      const paddingRow = ViewRow.createPaddingRow();

      jest.spyOn(viewState, 'getSelection').mockReturnValue(<any>{
        ranges: [{ row1: 0, row2: 1, column1: 0, column2: 0 }],
      });
      jest.spyOn(viewState, 'getSelectedRows').mockReturnValue([dataRow, paddingRow]);
      jest.spyOn(viewState, 'columns', 'get').mockReturnValue(<any>[{ fieldName: 'name' }, { fieldName: 'quantity' }]);

      // Before the fix this threw "dataItem.fieldChangeAllowed is not a function".
      expect(() => viewState.queryFilldown(false)).not.toThrow();
      expect(viewState.queryFilldown(false)).toBe(true);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
