import dxDataGrid from 'devextreme/ui/data_grid';
import { createColumnOptions, MEPColumnOptions } from '../options/column-options';
import { createExtensionMethods } from './extension-methods';

describe('MEPExtensionMethods', () => {
  describe('isCellManuallyChanged', () => {
    it('should check cell value manually changed or not', () => {
      const methods = createExtensionMethods();
      const isManuallyChanged = methods.isCellManuallyChanged({
        data: { labor: 12.052, laborManuallyChanged: true },
        column: createColumnOptions({ dataField: 'labor' })
      });
      expect(isManuallyChanged).toBeTruthy();
    });
  });

  it('should maintain configured extension methods over their defaults', () => {
    const isCellManuallyChanged = (cell: { data: any; component: dxDataGrid; column: MEPColumnOptions }) => {
      return false;
    };
    const methods = createExtensionMethods({ isCellManuallyChanged: isCellManuallyChanged });
    expect(methods.isCellManuallyChanged).toEqual(isCellManuallyChanged);
  });
});
