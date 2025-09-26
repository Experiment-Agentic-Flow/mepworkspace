import { ChangeDetectionStrategy, ChangeDetectorRef, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { QuantityTakeoffManagerFacade, ConnectFileItem, QuantityTakeoffItemQuantitiesFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {PropertyResetRequest} from 'libs/livecount/quantity-takeoff/model/src/lib/property-reset-request';
import { QuantityAnnotationType } from '@hcworkspace/livecount/quantity-takeoff/model';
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

  constructor(private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade, private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade) {
    super();
  }

  onRestoreButtonClick(cellData: { column: { name: string }, data: ConnectFileItem }): void {
    const resetRequest: PropertyResetRequest = {
      fieldName: cellData.column.name,
      takeoffData: cellData.data
    };
    
    this.quantityTakeoffManagerFacade.resetProperty(resetRequest);
  }

  onAnnotationLinkIconClick(cell) {
    const fieldName = cell?.column?.name;
    this.quantityTakeoffItemQuantitiesFacade.setActiveQuantity(cell.column.name, QuantityAnnotationType.count);
    
    // Add visual indication that annotation process has started
    const cellElement = document.getElementById('annotation-link-' + cell.rowIndex + '-' + cell.columnIndex);
    if (cellElement) {
      cellElement.parentElement.classList.add('annotation-in-progress');
    }
  }
}
