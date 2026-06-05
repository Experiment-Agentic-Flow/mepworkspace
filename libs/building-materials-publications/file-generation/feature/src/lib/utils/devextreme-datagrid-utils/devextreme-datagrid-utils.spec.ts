import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

import * as devextremeDatagridUtils from './devextreme-datagrid-utils';

describe('DevextremeDatagridUtils', () => {
  describe('hasFilterApplied', () => {
    it('should return true when combined filter exists', () => {
      const dataGrid = {
        instance: {
          getCombinedFilter: jest.fn().mockReturnValue(['field', '=', 'value']),
        },
      } as unknown as DxDataGridComponent;

      const result = devextremeDatagridUtils.hasFilterApplied(dataGrid);

      expect(result).toBe(true);
    });

    it('should return false when combined filter is empty', () => {
      const dataGrid = {
        instance: {
          getCombinedFilter: jest.fn().mockReturnValue(null),
        },
      } as unknown as DxDataGridComponent;

      const result = devextremeDatagridUtils.hasFilterApplied(dataGrid);

      expect(result).toBe(false);
    });

    it('should return undefined when datagrid instance is missing', () => {
      const dataGrid = undefined;

      const result = devextremeDatagridUtils.hasFilterApplied(dataGrid);

      expect(result).toBe(undefined);
    });
  });

  describe('hasSortingApplied', () => {
    it('should return true when at least one visible column has sort order', () => {
      const dataGrid = {
        instance: {
          getVisibleColumns: jest.fn().mockReturnValue([{ sortOrder: 'asc' }, { sortOrder: undefined }]),
        },
      } as unknown as DxDataGridComponent;

      const result = devextremeDatagridUtils.hasSortingApplied(dataGrid);

      expect(result).toBe(true);
    });

    it('should return false when no visible columns have sort order', () => {
      const dataGrid = {
        instance: {
          getVisibleColumns: jest.fn().mockReturnValue([{ sortOrder: undefined }, {}]),
        },
      } as unknown as DxDataGridComponent;

      const result = devextremeDatagridUtils.hasSortingApplied(dataGrid);

      expect(result).toBe(false);
    });

    it('should return false when visible columns are not available', () => {
      const dataGrid = {
        instance: {
          getVisibleColumns: jest.fn().mockReturnValue(undefined),
        },
      } as unknown as DxDataGridComponent;

      const result = devextremeDatagridUtils.hasSortingApplied(dataGrid);

      expect(result).toBe(false);
    });

    it('should return undefined when datagrid is missing', () => {
      const dataGrid = undefined;

      const result = devextremeDatagridUtils.hasSortingApplied(dataGrid);

      expect(result).toBe(undefined);
    });
  });

  describe('clearAllFilters', () => {
    it('should clear all column filters and grid filter when datagrid exists', () => {
      const columns = [{ dataField: 'status' }] as DxDataGridTypes.Column[];
      const columnOption = jest.fn();
      const clearFilter = jest.fn();
      const dataGrid = {
        instance: {
          getVisibleColumns: jest.fn().mockReturnValue(columns),
          columnOption,
          clearFilter,
        },
      } as unknown as DxDataGridComponent;

      devextremeDatagridUtils.clearAllFilters(dataGrid);

      expect(columnOption).toHaveBeenNthCalledWith(1, 'status', 'filterValues', null);
      expect(columnOption).toHaveBeenNthCalledWith(2, 'status', 'selectedFilterOperation', null);
      expect(columnOption).toHaveBeenNthCalledWith(3, 'status', 'filterType', null);
      expect(clearFilter).toHaveBeenCalledTimes(1);
    });

    it('should do nothing when datagrid is missing', () => {
      expect(() => devextremeDatagridUtils.clearAllFilters(undefined)).not.toThrow();
    });
  });

  describe('clearAllSorting', () => {
    it('should clear sorting when datagrid exists', () => {
      const clearSorting = jest.fn();
      const dataGrid = {
        instance: {
          clearSorting,
        },
      } as unknown as DxDataGridComponent;

      devextremeDatagridUtils.clearAllSorting(dataGrid);

      expect(clearSorting).toHaveBeenCalledTimes(1);
    });

    it('should do nothing when datagrid is missing', () => {
      expect(() => devextremeDatagridUtils.clearAllSorting(undefined)).not.toThrow();
    });
  });
});
