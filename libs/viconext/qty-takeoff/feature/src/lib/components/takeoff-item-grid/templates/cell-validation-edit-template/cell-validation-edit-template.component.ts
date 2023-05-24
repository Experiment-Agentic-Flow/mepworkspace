import { Component, Input, OnInit } from '@angular/core';
import { QuantityTakeoffGridExtensionMethods } from '../../takeoff-item-grid.component';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';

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

  // showAnnotation(cellData) {
  //   const { showAnnotationIcon } = this.extensionMethods.lengthAndCountCellLookupData(cellData);
  //   return showAnnotationIcon;
  // }


}
