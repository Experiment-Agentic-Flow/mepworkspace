export interface GridColumn {
  dataField: string;
  caption: string;
  width?: number;
  visible?: boolean;
  allowFiltering?: boolean;
  allowSorting?: boolean;
  imageTemplate?: string;
}
