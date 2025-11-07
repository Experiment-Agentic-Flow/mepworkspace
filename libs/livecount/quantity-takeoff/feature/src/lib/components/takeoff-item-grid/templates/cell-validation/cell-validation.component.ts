import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import {
  QuantityTakeoffManagerFacade,
  ConnectFileItem,
  QuantityTakeoffItemQuantitiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { PropertyResetRequest, QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import dxDataGrid from 'devextreme/ui/data_grid';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';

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

  private annotationSupportedPropertyTypes = [
    PropertyType.Number,
    PropertyType.LengthMeasure,
    PropertyType.AreaMeasure,
  ];

  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private drawingsApi: DrawingsApi
  ) {
    super();
  }

  onRestoreButtonClick(cellData: { component: dxDataGrid; column: { name: string }; data: ConnectFileItem }): void {
    const resetRequest: PropertyResetRequest = {
      fieldName: cellData.column.name,
      takeoffData: cellData.data,
    };

    this.quantityTakeoffManagerFacade.resetProperty(resetRequest);

    this.closeEditCell(cellData.component);
  }

  shouldShowAnnotationLinkIcon(cell: { data?: any; column?: { name: string } }): boolean {
    // Call the extension method to determine property type for this cell.
    const propertyType = this.extensionMethods?.getQuantityCellPropertyType?.(cell);
    return (
      propertyType !== undefined &&
      this.annotationSupportedPropertyTypes.includes(propertyType) &&
      !!this.drawingsApi.selectedDrawing()
    );
  }

  onAnnotationLinkIconClick(cell) {
    // Call the extension method to determine property type for this cell.
    const propertyType = this.extensionMethods.getQuantityCellPropertyType(cell);

    let annotationType: QuantityAnnotationType;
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

    this.closeEditCell(cell.component);
  }

  onCancelAnnotationClick(cell) {
    const fieldName = cell.column.name;

    if (!!cell.data[fieldName]?.hasAnnotation) {
      // Get the annotation ID from the cell data if available
      const annotationGroupId = cell.data[fieldName].quantityTakeoffId;

      if (!!annotationGroupId) {
        this.quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup(annotationGroupId);
      }
    }
  }

  private closeEditCell(grid: dxDataGrid): void {
    requestAnimationFrame(() => {
      grid.closeEditCell();
    });
  }
}
