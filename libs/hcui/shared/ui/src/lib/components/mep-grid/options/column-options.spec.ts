import { createColumnOptions } from "./column-options";

describe('createColumnOptions', () => {
  it('should validate that a dataField has been specified', () => {
    expect(() => createColumnOptions({})).toThrow();
  });

  it('should provide default column options', () => {
    const options = createColumnOptions({
      dataField: 'fieldName',
    });

    expect(options.alignment).toEqual('left');
    expect(options.dataField).toEqual('fieldName');
    expect(options.cellTemplate).toEqual('defaultCell');
    expect(options.headerCellTemplate).toEqual('defaultHeaderCell');
    expect(options.visible).toBeTruthy();
    expect(options.allowSorting).toBeFalsy();
  });

  it('should maintain configured column options over their defaults', () => {
    const options = createColumnOptions({
      alignment: 'right',
      dataField: 'fieldName',
      cellTemplate: 'precisionThreeCell',
      headerCellTemplate: 'currencyHeaderCell',
      visible: false,
      allowSorting: true
    });

    expect(options.alignment).toEqual('right');
    expect(options.dataField).toEqual('fieldName');
    expect(options.cellTemplate).toEqual('precisionThreeCell');
    expect(options.headerCellTemplate).toEqual('currencyHeaderCell');
    expect(options.visible).toBeFalsy();
    expect(options.allowSorting).toBeTruthy();
  });
});