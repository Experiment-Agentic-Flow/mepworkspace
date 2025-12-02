import { dxDataGridColumn } from 'devextreme/ui/data_grid';

export class SectionModel {
  id: string;
  title: string;
  columns: Array<dxDataGridColumn>;
  hideSelectAllOption: boolean = false;
  numberOfVisibleColumns: number;
  numberOfTotalColumns: number;
}