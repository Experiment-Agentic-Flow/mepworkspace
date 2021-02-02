export interface GridColumn {
  dataField: string;
  caption?: string;
  width?: number;
  visible?: boolean;
  allowFiltering?: boolean;
  allowSorting?: boolean;
  allowEditing?: boolean;
  cellTextAlign?: 'left' | 'right' | 'center';
  precision?: number;
  cssClass?: string;
  cellTemplate?: string;
  editCellTemplate?: string;
  headerCellTemplate?: string;
  minWidth?: number;
}
