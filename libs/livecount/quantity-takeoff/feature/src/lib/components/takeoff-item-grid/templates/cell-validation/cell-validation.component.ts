import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { ResetTakeoffQuantity } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';

@Component({
  selector: 'mep-cell-validation',
  templateUrl: './cell-validation.component.html',
  styleUrls: ['./cell-validation.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CellValidationComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: QuantityTakeoffGridExtensionMethods;
  @Input() isGroupingApplied: boolean;
  constructor(private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) {
    super();
  }
  onResetClick(cellData: any) {
    let fieldName = cellData.column.name;
    const revertRequest: ResetTakeoffQuantity = {
      takeoffItemId: cellData.data.id,
      fieldName: fieldName,
      updatedQtyValue: cellData.data[fieldName].originalValue,
    };
    this.quantityTakeoffManagerFacade.resetQuantity(revertRequest);
  }
}
