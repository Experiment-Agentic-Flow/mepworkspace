import { createColumnOptions, MEPColumnOptions } from '../options/column-options';
import { createExtensionMethods } from './extension-methods';

describe('MEPExtensionMethods', () => {
  it('should check cell value manually changed or not', () => {
    const methods = createExtensionMethods();
    const isManuallyChanged = methods.isCellManuallyChanged(
      { labor: 12.052, laborManuallyChanged: true },
      createColumnOptions({ dataField: 'labor' })
    );
    expect(isManuallyChanged).toBeTruthy();
  });

  it('should maintain configured extension methods over their defaults', () => {
    const isCellManuallyChanged = (data: any, column: MEPColumnOptions) => {
      return false;
    };
    const methods = createExtensionMethods({ isCellManuallyChanged: isCellManuallyChanged });
    expect(methods.isCellManuallyChanged).toEqual(isCellManuallyChanged);
  });
});
