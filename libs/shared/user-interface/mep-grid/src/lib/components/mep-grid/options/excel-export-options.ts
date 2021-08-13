import { CustomizeExcelCellOptions, ExcelExportOptions } from '../../../models/excel-export-options-type';
import { defaultMEPGridOptions } from './grid-options';
import * as _ from 'lodash';

export const defaultCustomizeExcelCell = (options: CustomizeExcelCellOptions): any => {};

export const defaultExportOptions: ExcelExportOptions = {
  allowExportSelectedData: true,
  customizeExcelCell: defaultCustomizeExcelCell,
  enabled: false,
  excelFilterEnabled: null,
  excelWrapTextEnabled: null,
  fileName: null,
  ignoreExcelErrors: null,
  proxyUrl: null,
  texts: {
    exportAll: 'Export all data',
    exportSelectedRows: 'Export selected rows',
    exportTo: 'Export',
  },
};

/**
 * Create default export options for the MEP Grid.
 * @param options: Grid export Options. Overlapping options will override their defaults.
 **/
export const createExcelExportOptions = (options?: Partial<ExcelExportOptions>): ExcelExportOptions => {
  const newDefaultExportOptions = _.cloneDeep(defaultExportOptions);
  return { ...newDefaultExportOptions, ...options };
};
