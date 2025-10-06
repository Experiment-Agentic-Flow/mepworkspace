import { Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { QuantityTakeoffItemQuantitiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';

@Component({
  selector: 'mep-cell-validation-edit-template',
  templateUrl: './cell-validation-edit-template.component.html',
  styleUrls: ['./cell-validation-edit-template.component.scss'],
  standalone: false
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
    // Get the field name from the cell
    const fieldName = cell?.column?.name;

    // 2. If there's an annotation group attached to this cell
    if (cell.data?.[fieldName]?.hasAnnotation) {
      // Get the annotation ID from the cell data if available
      const annotationGroupId = cell.data[fieldName]?.quantityTakeoffId;

      if (annotationGroupId) {
        // Emit an action via the manager facade
        this.quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup(annotationGroupId);
      }

      // Update the takeoff quantity to clear the value
      // this.quantityTakeoffItemQuantitiesFacade.quantityValueCleared(fieldName);
    }

    // 4. Remove the visual indication that annotation process was started
    const cellElements = document.querySelectorAll('.annotation-icon-container.annotation-in-progress');
    cellElements.forEach((element) => {
      element.classList.remove('annotation-in-progress');
    });
  }

}
