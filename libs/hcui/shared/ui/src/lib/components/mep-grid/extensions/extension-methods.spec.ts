import dxDataGrid from 'devextreme/ui/data_grid';
import { createColumnOptions, MEPColumnOptions } from '../options/column-options';
import { createExtensionMethods } from './extension-methods';

describe('MEPExtensionMethods', () => {
  describe('isCellManuallyChanged', () => {
    it('should check cell value manually changed or not', () => {
      const methods = createExtensionMethods();
      const isManuallyChanged = methods.isCellManuallyChanged({
        data: { labor: 12.052, laborManuallyChanged: true },
        column: createColumnOptions({ dataField: 'labor' }),
      });
      expect(isManuallyChanged).toBeTruthy();
    });
  });

  describe('showMissingNotification', () => {
    it('should show missing notification if cell value is zero', () => {
      const methods = createExtensionMethods();
      const showMissingNotification = methods.showMissingNotification({
        data: { labor: 0 },
        column: createColumnOptions({ dataField: 'labor' }),
      });
      expect(showMissingNotification).toBeTruthy();
    });

    it('should not show missing notification if cell value is greater zero', () => {
      const methods = createExtensionMethods();
      const showMissingNotification = methods.showMissingNotification({
        data: { netPrice: 200 },
        column: createColumnOptions({ dataField: 'netPrice' }),
      });
      expect(showMissingNotification).toBeFalsy();
    });
  });

  it('should maintain configured extension methods over their defaults', () => {
    const isCellManuallyChanged = (cell: { data: any; component: dxDataGrid; column: MEPColumnOptions }) => {
      return false;
    };
    const showMissingNotification = (cell: { data: any; component: dxDataGrid; column: MEPColumnOptions }) => {
      return false;
    };
    const methods = createExtensionMethods({
      isCellManuallyChanged: isCellManuallyChanged,
      showMissingNotification: showMissingNotification,
    });
    
    expect(methods.isCellManuallyChanged).toEqual(isCellManuallyChanged);
    expect(methods.showMissingNotification).toEqual(showMissingNotification);
  });
});
