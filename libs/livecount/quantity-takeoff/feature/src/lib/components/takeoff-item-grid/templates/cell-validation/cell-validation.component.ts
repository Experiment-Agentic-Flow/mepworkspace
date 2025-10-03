import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { QuantityTakeoffManagerFacade, ConnectFileItem, QuantityTakeoffItemQuantitiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {PropertyResetRequest} from 'libs/livecount/quantity-takeoff/model/src/lib/property-reset-request';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { filter, take } from 'rxjs';
@Component({
  selector: 'mep-cell-validation',
  templateUrl: './cell-validation.component.html',
  styleUrls: ['./cell-validation.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class CellValidationComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: QuantityTakeoffGridExtensionMethods;
  @Input() isGroupingApplied: boolean;
  cdr: ChangeDetectorRef;

  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade
  ) {
    super();
  }

  onRestoreButtonClick(cellData: { column: { name: string }; data: ConnectFileItem }): void {
    const resetRequest: PropertyResetRequest = {
      fieldName: cellData.column.name,
      takeoffData: cellData.data,
    };

    this.quantityTakeoffManagerFacade.resetProperty(resetRequest);
  }

  onAnnotationLinkIconClick(cell) {
    const fieldName = cell?.column?.name;

    // The grid configuration returns a PropertyType (or undefined) from shouldDisplayAnnotationLinkIcon.
    // Call the extension method to determine property type for this cell.
    const propertyType = this.extensionMethods?.shouldDisplayAnnotationLinkIcon?.(cell);

    // If undefined, the grid does not support annotation for this cell.
    if (typeof propertyType === 'undefined' || propertyType === null) return;

    let annotationType: QuantityAnnotationType = QuantityAnnotationType.count;
    switch (propertyType) {
      case PropertyType.Number:
        annotationType = QuantityAnnotationType.count;
        break;
      case PropertyType.LengthMeasure:
        annotationType = QuantityAnnotationType.length;
        break;
      case PropertyType.AreaMeasure:
        annotationType = QuantityAnnotationType.area;
        break;
      default:
        annotationType = QuantityAnnotationType.count;
    }

    this.quantityTakeoffItemQuantitiesFacade.setActiveQuantity(cell.column.name, annotationType);

    // Add visual indication that annotation process has started
    const cellElement = document.getElementById('annotation-link-' + cell.rowIndex + '-' + cell.columnIndex);
    if (cellElement) {
      cellElement.parentElement.classList.add('annotation-in-progress');
    }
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
