import { afterNextRender, ChangeDetectionStrategy, Component, inject, Input, Injector } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import {
  QuantityTakeoffManagerFacade,
  ConnectFileItem,
  CustomPropertiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { PropertyResetRequest, QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import dxDataGrid from 'devextreme/ui/data_grid';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { QuantityTakeoffGridsNewRowManagementService } from '../../../../services/quantity-takeoff-grids-new-row-management.service';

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
    PropertyType.Count,
    PropertyType.LengthMeasure,
    PropertyType.AreaMeasure,
  ];
  private readonly selectedDrawing = this.drawingsApi.selectedDrawing;
  private readonly customPropertiesFacade = inject(CustomPropertiesFacade);
  private readonly injector = inject(Injector);

  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private quantityTakeoffGridsNewRowManagementService: QuantityTakeoffGridsNewRowManagementService,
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
    const scale = this.selectedDrawing()?.scale;
    return (
      propertyType !== undefined && this.annotationSupportedPropertyTypes.includes(propertyType) && !!scale // Checking scale implicitly validates drawing exists (scale is a property of drawing)
    );
  }

  onAnnotationLinkIconClick(cell) {
    // Call the extension method to determine property type for this cell.
    const propertyType = this.extensionMethods.getQuantityCellPropertyType(cell);

    let annotationType: QuantityAnnotationType;
    switch (propertyType) {
      case PropertyType.Number:
      case PropertyType.Count:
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

    this.quantityTakeoffGridsNewRowManagementService.linkAnnotationToField(cell.column.name, annotationType);

    this.closeEditCell(cell.component);
  }

  onCancelAnnotationClick(cell) {
    const fieldName = cell.column.name;
    const annotationId = cell.data[fieldName].annotationId;

    this.quantityTakeoffGridsNewRowManagementService.removeLinkedAnnotationFromField(fieldName, annotationId);
  }

  isCustomProperty(columnName: string): boolean {
    return this.customPropertiesFacade.customProperties().some((cp) => cp.id === columnName);
  }

  private closeEditCell(grid: dxDataGrid): void {
    afterNextRender(
      () => {
        grid.closeEditCell();
      },
      { injector: this.injector }
    );
  }
}
