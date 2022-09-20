import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { Cell } from 'devextreme/ui/pivot_grid';
import { TakeoffAuditTrailGridExtensionMethods } from '../../takeoff-audit-trail-grid/configuration/takeoff-audit-trail-grid-extension-methods';

@Component({
  selector: 'mep-count-length-cell-template',
  templateUrl: './count-length-cell-template.component.html',
  styleUrls: ['./count-length-cell-template.component.scss'],
})
export class CountLengthCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: TakeoffAuditTrailGridExtensionMethods;
  @Input() isGroupingApplied: boolean;

  isReadOnlyCell: boolean;
  previousCellData: Cell;

  constructor() {
    super();
  }

  getCellText(cellData) {
    if (cellData === this.previousCellData) {
      return;
    }

    this.previousCellData = cellData;
    const { cellText, isReadOnly } = this.extensionMethods.lengthAndCountCellLookupData(cellData);
    this.isReadOnlyCell = isReadOnly;
    return cellText;
  }

  showAnnotation(cellData) {
    const { showAnnotationIcon } = this.extensionMethods.lengthAndCountCellLookupData(cellData);
    return showAnnotationIcon;
  }
}
