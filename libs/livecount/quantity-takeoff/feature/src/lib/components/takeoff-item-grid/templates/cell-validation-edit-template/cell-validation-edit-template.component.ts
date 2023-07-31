import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';

@Component({
  selector: 'mep-cell-validation-edit-template',
  templateUrl: './cell-validation-edit-template.component.html',
  styleUrls: ['./cell-validation-edit-template.component.scss'],
})
export class CellValidationEditTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: QuantityTakeoffGridExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor() {
    super();
  }

  onDataChange($event, cellInfo) {
    cellInfo.setValue($event.value);
  }

  showAnnotation(cellData) {
    const { showAnnotationIcon } = this.extensionMethods.takeoffQuantityCellLookupData(cellData);
    return showAnnotationIcon;
  }
}
