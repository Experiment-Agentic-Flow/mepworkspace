export interface GridColumn {
  dataField: string;
  caption: string;
  width?: number;
  visible?: boolean;
  allowFiltering?: boolean;
  allowSorting?: boolean;
  cellTextAlign?: 'left' | 'right' | 'center';
  precision?: number;
}
