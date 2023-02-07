import { createExcelExportOptions, defaultCustomizeExcelCell } from './excel-export-options';

describe('createExcelExportOptions', () => {
  it('should provide default grid excel export options', () => {
    const options = createExcelExportOptions();

    expect(options.allowExportSelectedData).toEqual(true);
    expect(options.enabled).toEqual(false);
    expect(options.texts).not.toBeNull();
    expect(options.texts.exportAll).toEqual('Export all data');
    expect(options.texts.exportSelectedRows).toEqual('Export selected rows');
    expect(options.texts.exportTo).toEqual('Export');
  });

  it('should maintain configured column options over their defaults', () => {
    const textsExportAllOverride = 'exportAll';
    const textsExportSelectedRowsOverride = 'exportSelectedRows';
    const textsExportToOverride = 'exportTo';

    const options = createExcelExportOptions({
      allowExportSelectedData: false,
      enabled: true,
      texts: {
        exportAll: textsExportAllOverride,
        exportSelectedRows: textsExportSelectedRowsOverride,
        exportTo: textsExportToOverride,
      },
    });

    expect(options.allowExportSelectedData).toEqual(false);
    expect(options.enabled).toEqual(true);
    expect(options.texts).not.toBeNull();
    expect(options.texts.exportAll).toEqual(textsExportAllOverride);
    expect(options.texts.exportSelectedRows).toEqual(textsExportSelectedRowsOverride);
    expect(options.texts.exportTo).toEqual(textsExportToOverride);
  });
});
