import { CustomizeExcelCellOptions } from '../../../models/excel-export-options-type';
import { createExcelExportOptions, defaultCustomizeExcelCell } from './excel-export-options';

describe('createExcelExportOptions', () => {
  it('should provide default grid excel export options', () => {
    const options = createExcelExportOptions();

    expect(options.allowExportSelectedData).toEqual(true);
    expect(options.enabled).toEqual(false);
    expect(options.excelFilterEnabled).toBeNull();
    expect(options.excelWrapTextEnabled).toBeNull();
    expect(options.fileName).toBeNull();
    expect(options.ignoreExcelErrors).toBeNull();
    expect(options.proxyUrl).toBeNull();
    expect(options.texts).not.toBeNull();
    expect(options.texts.exportAll).toEqual('Export all data');
    expect(options.texts.exportSelectedRows).toEqual('Export selected rows');
    expect(options.texts.exportTo).toEqual('Export');
    expect(options.customizeExcelCell).toEqual(defaultCustomizeExcelCell);
  });

  it('should maintain configured column options over their defaults', () => {
    const customizeExcelCellOverride = (options: CustomizeExcelCellOptions): any => {
      return false;
    };
    const fileNameOverride = 'fileName';
    const proxyUrlOverride = 'proxyUrl';
    const textsExportAllOverride = 'exportAll';
    const textsExportSelectedRowsOverride = 'exportSelectedRows';
    const textsExportToOverride = 'exportTo';

    const options = createExcelExportOptions({
      allowExportSelectedData: false,
      customizeExcelCell: customizeExcelCellOverride,
      enabled: true,
      excelFilterEnabled: false,
      excelWrapTextEnabled: false,
      fileName: fileNameOverride,
      ignoreExcelErrors: false,
      proxyUrl: proxyUrlOverride,
      texts: {
        exportAll: textsExportAllOverride,
        exportSelectedRows: textsExportSelectedRowsOverride,
        exportTo: textsExportToOverride,
      },
    });

    expect(options.allowExportSelectedData).toEqual(false);
    expect(options.customizeExcelCell).toEqual(customizeExcelCellOverride);
    expect(options.enabled).toEqual(true);
    expect(options.excelFilterEnabled).toEqual(false);
    expect(options.excelWrapTextEnabled).toEqual(false);
    expect(options.fileName).toEqual(fileNameOverride);
    expect(options.ignoreExcelErrors).toEqual(false);
    expect(options.proxyUrl).toEqual(proxyUrlOverride);
    expect(options.texts).not.toBeNull();
    expect(options.texts.exportAll).toEqual(textsExportAllOverride);
    expect(options.texts.exportSelectedRows).toEqual(textsExportSelectedRowsOverride);
    expect(options.texts.exportTo).toEqual(textsExportToOverride);
  });
});
