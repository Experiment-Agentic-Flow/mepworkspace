import { CellFormat } from './cell-format.enum';

export interface RowTemplate {
  cellValue?: number | string;
  translatedHeader: string;
  removableRowForRegion?: string[];
  deleteRow?: boolean;
  childRows?: RowTemplate[];
  cellFormat?: CellFormat;
}
