import { createColumnOptions, rowSelectorColumn } from "./column-options";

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
    expect(options.allowSorting).toBeTruthy();
    expect(options.allowReordering).toBeTruthy();
    expect(options.allowResizing).toBeTruthy();
    expect(options.allowGrouping).toBeFalsy();
    expect(options.showInColumnChooser).toBeTruthy();
    expect(options.allowHiding).toBeTruthy();
  });

  it('should maintain configured column options over their defaults', () => {
    const options = createColumnOptions({
      alignment: 'right',
      dataField: 'fieldName',
      cellTemplate: 'precisionThreeCell',
      headerCellTemplate: 'currencyHeaderCell',
      visible: false,
      allowSorting: true,
      allowReordering: false,
      allowResizing: false,
      allowGrouping: true
    });

    expect(options.alignment).toEqual('right');
    expect(options.dataField).toEqual('fieldName');
    expect(options.cellTemplate).toEqual('precisionThreeCell');
    expect(options.headerCellTemplate).toEqual('currencyHeaderCell');
    expect(options.visible).toBeFalsy();
    expect(options.allowSorting).toBeTruthy();
    expect(options.allowReordering).toBeFalsy();
    expect(options.allowResizing).toBeFalsy();
    expect(options.allowGrouping).toBeTruthy();
  });

  it('should provide configuration for row selector column', () => {
    const column = rowSelectorColumn;

    expect(column.dataField).toEqual('rowSelector');
    expect(column.allowSorting).toBeFalsy();
    expect(column.allowResizing).toBeFalsy();
    expect(column.allowReordering).toBeFalsy();
    expect(column.cssClass).toEqual('row-selector');
    expect(column.width).toEqual('16px');
    expect(column.showInColumnChooser).toEqual(false);
  })
});