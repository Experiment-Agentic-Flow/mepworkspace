import { DataGridCell } from 'devextreme/excel_exporter';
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
  font?;
  value?: string | number | Date;
  numberFormat?: string;
  gridCell?: DataGridCell;
}

export interface ExcelExportOptions {
  allowExportSelectedData?: boolean;
  enabled?: boolean;
  texts?: { exportAll?: string; exportSelectedRows?: string; exportTo?: string };
}
