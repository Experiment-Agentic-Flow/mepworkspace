import { ExcelDataGridCell } from 'devextreme/excel_exporter';
import { ExcelFont } from 'devextreme/exporter/excel/excel.doc_comments';
import dxDataGrid from 'devextreme/ui/data_grid';

export interface CustomizeExcelCellOptions {
  component?: dxDataGrid;
  horizontalAlignment?:
    | 'center'
    | 'centerContinuous'
    | 'distributed'
    | 'fill'
    | 'general'
    | 'justify'
    | 'left'
    | 'right';
  verticalAlignment?: 'bottom' | 'center' | 'distributed' | 'justify' | 'top';
  wrapTextEnabled?: boolean;
  backgroundColor?: string;
  fillPatternType?:
    | 'darkDown'
    | 'darkGray'
    | 'darkGrid'
    | 'darkHorizontal'
    | 'darkTrellis'
    | 'darkUp'
    | 'darkVertical'
    | 'gray0625'
    | 'gray125'
    | 'lightDown'
    | 'lightGray'
    | 'lightGrid'
    | 'lightHorizontal'
    | 'lightTrellis'
    | 'lightUp'
    | 'lightVertical'
    | 'mediumGray'
    | 'none'
    | 'solid';
  fillPatternColor?: string;
  font?: ExcelFont;
  value?: string | number | Date;
  numberFormat?: string;
  gridCell?: ExcelDataGridCell;
}

export interface ExcelExportOptions {
  allowExportSelectedData?: boolean;
  customizeExcelCell?: (options: CustomizeExcelCellOptions) => any;
  enabled?: boolean;
  excelFilterEnabled?: boolean;
  excelWrapTextEnabled?: boolean;
  fileName?: string;
  ignoreExcelErrors?: boolean;
  proxyUrl?: string;
  texts?: { exportAll?: string; exportSelectedRows?: string; exportTo?: string };
}
