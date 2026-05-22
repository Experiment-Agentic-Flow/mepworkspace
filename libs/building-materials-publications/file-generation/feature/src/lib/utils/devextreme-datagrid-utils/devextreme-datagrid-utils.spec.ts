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
    it('should return true when fullName contains sortOrder', () => {
      const event = {
        fullName: 'columns[0].sortOrder',
      } as DxDataGridTypes.OptionChangedEvent;

      const result = devextremeDatagridUtils.hasSortingApplied(event);

      expect(result).toBe(true);
    });

    it('should return false when fullName does not contain sortOrder', () => {
      const event = {
        fullName: 'columns[0].caption',
      } as DxDataGridTypes.OptionChangedEvent;

      const result = devextremeDatagridUtils.hasSortingApplied(event);

      expect(result).toBe(false);
    });

    it('should return undefined when event is missing', () => {
      const event = undefined;

      const result = devextremeDatagridUtils.hasSortingApplied(event);

      expect(result).toBe(undefined);
    });
  });
});
