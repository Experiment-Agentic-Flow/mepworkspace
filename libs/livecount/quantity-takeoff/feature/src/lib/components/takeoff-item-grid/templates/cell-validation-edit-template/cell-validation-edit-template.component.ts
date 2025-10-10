import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { QuantityTakeoffItemQuantitiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';

@Component({
  selector: 'mep-cell-validation-edit-template',
  templateUrl: './cell-validation-edit-template.component.html',
  styleUrls: ['./cell-validation-edit-template.component.scss'],
  standalone: false,
})
export class CellValidationEditTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: QuantityTakeoffGridExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade) {
    super();
  }

  onDataChange($event, cellInfo) {
    cellInfo.setValue($event.value);
  }

  onCancelAnnotationClick(cell) {
    const fieldName = cell?.column?.name;

    if (cell.data?.[fieldName]?.hasAnnotation) {
      // Get the annotation ID from the cell data if available
      const annotationGroupId = cell.data[fieldName]?.quantityTakeoffId;

      if (annotationGroupId) {
        this.quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup(annotationGroupId);
      }
    }
  }
}
