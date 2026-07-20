import { ViewState } from './view-state';

import { ViewInfo } from './view-info';
import { ViewSortInfo } from './view-sort-info';
import { ViewConditionInfo } from './view-condition-info';
import { GroupMode } from './group-mode';
import { ViewColumnInfo } from './view-column-info';
import { ConditionCriteria } from '@hcworkspace/ecui/utils-common-model';
import { DataType } from '@hcworkspace/ecui/utils-common-model';

describe('ViewStateColumns', () => {
  let viewState: ViewState;
  let viewInfo: ViewInfo;
  let sortName: ViewSortInfo;
  let sortQuantity: ViewSortInfo;
  let columnName: ViewColumnInfo;
  let columnQuantity: ViewColumnInfo;
  let condQty10: ViewConditionInfo;

  beforeEach(() => {
    jest.resetAllMocks();
    condQty10 = new ViewConditionInfo('dummy', 'quantity', 'Quantity', DataType.Number, ConditionCriteria.EqualTo, 10);
    sortName = new ViewSortInfo('dummy', 'name', 'name', DataType.String, GroupMode.None);
    sortQuantity = new ViewSortInfo('dummy', 'quantity', 'Quantity', DataType.Number, GroupMode.None);
    columnName = new ViewColumnInfo('name', 'Name', DataType.String);
    columnQuantity = new ViewColumnInfo('quantity', 'Quantity', DataType.Number);

    viewInfo = new ViewInfo(
      'test',
      'test',
      'test',
      undefined,
      [columnName, columnQuantity],
      [sortName, sortQuantity],
      [condQty10]
    );
    viewState = new ViewState();

    viewState.setViewInfo(viewInfo);
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(viewState.viewStateColumns).toBeTruthy();
    });
  });

  describe('hideColumn', () => {
    it('should mark the specified column as hidden when hideColumn is called with a valid index', () => {
      viewState.viewStateColumns.hideColumn(1);

      expect(viewInfo.columns[1].hidden).toBeTruthy();
      expect(viewInfo.columns[0].hidden).toBeFalsy();
    });

    it('should notify of column changes when hideColumn hides a valid column', () => {
      const spy = jest.spyOn(viewState, 'columnsChanged');

      viewState.viewStateColumns.hideColumn(0);

      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('columnToLeftIsHidden', () => {
    it('should return true when the column to the left is hidden', () => {
      viewState.viewStateColumns.hideColumn(0);

      expect(viewState.viewStateColumns.columnToLeftIsHidden(1)).toBeTruthy();
    });

    it('should return false when the index is 0 and there is no column to the left', () => {
      expect(viewState.viewStateColumns.columnToLeftIsHidden(0)).toBeFalsy();
    });

    it('should return true when passed a column object and the column to its left is hidden', () => {
      viewState.viewStateColumns.hideColumn(0);

      expect(viewState.viewStateColumns.columnToLeftIsHidden(columnQuantity)).toBeTruthy();
    });
  });

  describe('columnToRightIsHidden', () => {
    it('should return true when the column to the right is hidden', () => {
      viewState.viewStateColumns.hideColumn(1);

      expect(viewState.viewStateColumns.columnToRightIsHidden(0)).toBeTruthy();
    });

    it('should return false when at the last column and there is no column to the right', () => {
      expect(viewState.viewStateColumns.columnToRightIsHidden(1)).toBeFalsy();
    });

    it('should return true when passed a column object and the column to its right is hidden', () => {
      viewState.viewStateColumns.hideColumn(1);

      expect(viewState.viewStateColumns.columnToRightIsHidden(columnName)).toBeTruthy();
    });
  });

  describe('unhideColumnToTheLeft', () => {
    it('should unhide the column to the left when unhideColumnToTheLeft is called with a valid index', () => {
      viewState.viewStateColumns.hideColumn(0);

      viewState.viewStateColumns.unhideColumnToTheLeft(1);

      expect(viewInfo.columns[0].hidden).toBeFalsy();
    });
  });

  describe('unhideColumnToTheRight', () => {
    it('should unhide the column to the right when unhideColumnToTheRight is called with a valid index', () => {
      viewState.viewStateColumns.hideColumn(1);

      viewState.viewStateColumns.unhideColumnToTheRight(0);

      expect(viewInfo.columns[1].hidden).toBeFalsy();
    });
  });

  describe('reorderColumns', () => {
    it('should reorder columns to match the provided field name order when reorderColumns is called', () => {
      const newOrder = [columnQuantity.fieldName, columnName.fieldName];

      viewState.viewStateColumns.reorderColumns(newOrder);

      expect(viewInfo.columns[0].fieldName).toBe('quantity');
      expect(viewInfo.columns[1].fieldName).toBe('name');
    });

    it('should notify of column changes when reorderColumns is called', () => {
      const spy = jest.spyOn(viewState, 'columnsChanged');

      viewState.viewStateColumns.reorderColumns([columnName.fieldName, columnQuantity.fieldName]);

      expect(spy).toHaveBeenCalledWith(true);
    });
  });

  describe('resizedColumn', () => {
    it('should update column width and notify when resizedColumn is called with a valid index', () => {
      const spy = jest.spyOn(viewState, 'columnsChanged');
      viewInfo.columns[0].width = 200;

      viewState.viewStateColumns.resizedColumn(0, 100);

      expect(viewInfo.columns[0].width).toBe(100);
      expect(spy).toHaveBeenCalledWith(true);
    });

    it('should not notify when resizedColumn is called with an out-of-range index', () => {
      const spy = jest.spyOn(viewState, 'columnsChanged');

      viewState.viewStateColumns.resizedColumn(100, 200);

      expect(spy).not.toHaveBeenCalled();
    });
  });

  describe('removeColumn', () => {
    it('should return -1 when removeColumn is called with an out-of-range index', () => {
      const result = viewState.viewStateColumns.removeColumn(-1);

      expect(result).toBe(-1);
    });

    it('should remove the column and mark viewInfo as changed by user when removeColumn is called with a valid index', () => {
      viewInfo.changedByUser = false;

      viewState.viewStateColumns.removeColumn(0);

      expect(viewInfo.columns.length).toBe(1);
      expect(viewInfo.changedByUser).toBeTruthy();
    });
  });

  describe('insertedColumns', () => {
    it('should insert new columns at the specified position and notify when insertedColumns is called', () => {
      const spy = jest.spyOn(viewState, 'columnsChanged');
      const ci = new ViewColumnInfo('desc', 'Description', DataType.String);

      viewState.viewStateColumns.insertedColumns([ci], 0);

      expect(viewInfo.columns.length).toBe(3);
      expect(viewInfo.columns[0].fieldName).toBe('desc');
      expect(spy).toHaveBeenCalledWith(true);
    });
  });
});
