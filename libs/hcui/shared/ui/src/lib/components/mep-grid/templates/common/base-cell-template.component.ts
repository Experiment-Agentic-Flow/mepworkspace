import dxDataGrid, { dxDataGridColumn } from "devextreme/ui/data_grid";
import { MEPExtensionMethods } from "../../extensions/extension-methods";

export abstract class BaseCellTemplateComponent {
  extensionMethods: MEPExtensionMethods;

  isCellManuallyChanged(cell: { data?: any, component?: dxDataGrid, column?: dxDataGridColumn }) {
    if (this.extensionMethods) {
      return (this.extensionMethods.isCellManuallyChanged && this.extensionMethods.isCellManuallyChanged(cell));
    }

    return false;
  }
}
