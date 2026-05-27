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
});
