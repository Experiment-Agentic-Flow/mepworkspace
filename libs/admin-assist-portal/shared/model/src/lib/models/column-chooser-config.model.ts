import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import { SectionModel } from './section.model';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';

export class ColumnChooserConfigModel {
  mepGrid: MEPGridComponent;
  sections: Array<SectionModel>;
  columns: Array<dxDataGridColumn>;
}
