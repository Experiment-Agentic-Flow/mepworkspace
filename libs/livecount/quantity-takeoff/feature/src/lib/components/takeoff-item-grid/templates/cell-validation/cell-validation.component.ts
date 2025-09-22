import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { QuantityTakeoffManagerFacade, ConnectFileItem } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {PropertyResetRequest} from 'libs/livecount/quantity-takeoff/model/src/lib/property-reset-request';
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

  constructor(private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) {
    super();
  }

  onRestoreButtonClick(cellData: { column: { name: string }, data: ConnectFileItem }): void {
    const resetRequest: PropertyResetRequest = {
      fieldName: cellData.column.name,
      takeoffData: cellData.data
    };
    
    this.quantityTakeoffManagerFacade.resetProperty(resetRequest);
  }
}
