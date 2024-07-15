import { CellFormat } from './cell-format.enum';

export interface ColumnTemplate {
  values?: number[] | string[] | Date[];
  translatedHeader: string;
  removableColumnForRegion?: string[];
  cellFormat?: CellFormat;
}
