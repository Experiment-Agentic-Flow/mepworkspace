export interface RowTemplate {
  cellValue?: number | string;
  translatedHeader: string;
  removableRowForRegion?: string[];
  deleteRow?: boolean
  childRows?: RowTemplate[];
  numFmt?: string;
}
