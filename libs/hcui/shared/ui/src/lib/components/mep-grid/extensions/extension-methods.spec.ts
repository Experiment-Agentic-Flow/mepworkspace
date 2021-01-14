import dxDataGrid from 'devextreme/ui/data_grid';
import { createColumnOptions, MEPColumnOptions } from '../options/column-options';
import { createExtensionMethods } from './extension-methods';

describe('MEPExtensionMethods', () => {
  describe('isCellManuallyChanged', () => {
    it('should check cell value manually changed or not', () => {
      const methods = createExtensionMethods();
      const isManuallyChanged = methods.isCellManuallyChanged({
        data: { labor: 12.052, laborManuallyChanged: true },
        component: <any>{
          columnCount() {
            return 0;
          }
        },
        column: createColumnOptions({ dataField: 'labor' })
      });
      expect(isManuallyChanged).toBeTruthy();
    });

    it('should return cell value manually status as false while grouping applied', () => {
      const methods = createExtensionMethods();
      const cell = {
        data: { labor: 12.052, laborManuallyChanged: true },
        component: <any>{
          columnCount() {
            return 2;
          },
          columnOption() {}
        },
        column: createColumnOptions({ dataField: 'labor' })
      };

      const spyColumnOption = spyOn(cell.component, 'columnOption');
      spyColumnOption.withArgs(0).and.returnValue({ groupIndex: 0 });
      spyColumnOption.withArgs(1).and.returnValue({});

      const isManuallyChanged = methods.isCellManuallyChanged(cell);

      expect(isManuallyChanged).toBeFalsy();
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
