import { Component, ChangeDetectionStrategy } from '@angular/core';
import dxDataGrid, { Column } from 'devextreme/ui/data_grid';
import { MEPExtensionMethods } from '../../extensions/extension-methods';

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export abstract class BaseCellTemplateComponent {
  abstract extensionMethods: MEPExtensionMethods;
  isGroupingApplied?: boolean;

  isCellManuallyChanged(cell: { data?: any; component?: dxDataGrid; column?: Column }) {
    return this.extensionMethods?.isCellManuallyChanged && this.extensionMethods.isCellManuallyChanged(cell);
  }

  showCellNotification(cell: { data?: any; component?: dxDataGrid; column?: Column }) {
    return this.extensionMethods?.showCellNotification ? this.extensionMethods.showCellNotification(cell) : undefined;
  }

  loadCellLookupData(cell: { data?: any; component?: dxDataGrid; column?: Column }) {
    return this.extensionMethods?.loadCellLookupData ? this.extensionMethods.loadCellLookupData(cell) : undefined;
  }
}
