import { Input } from "@angular/core";
import dxDataGrid, { dxDataGridColumn } from "devextreme/ui/data_grid";
import { MEPExtensionMethods } from "../../extensions/extension-methods";

export abstract class BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  isCellManuallyChanged(cell: { data?: any, component?: dxDataGrid, column?: dxDataGridColumn }) {
    return (!this.isGroupingApplied && this.extensionMethods?.isCellManuallyChanged && this.extensionMethods.isCellManuallyChanged(cell));
  }
}
