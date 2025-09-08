import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffGridExtensionMethods } from '../../configuration/quantity-takeoff-grid-extension-methods';
import { PropertyDetail, RestoreTakeoffQuantity } from '@hcworkspace/livecount/quantity-takeoff/model';
import { 
  QuantityTakeoffManagerFacade,
  QuantityTakeoffOPFSService 
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { TakeoffItemDataSourceConfig } from '../../configuration/takeoff-item-data-source-config';

@Component({
  selector: 'mep-cell-validation',
  templateUrl: './cell-validation.component.html',
  styleUrls: ['./cell-validation.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false
})
export class CellValidationComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: QuantityTakeoffGridExtensionMethods;
  @Input() isGroupingApplied: boolean;
  @Input() dataSourceConfig: TakeoffItemDataSourceConfig;
  
  constructor(
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
  ) {
    super();
  }

  async onRestoreClick(cellData: any): Promise<void> {
    const fieldName = cellData.column.name;
    const itemId = cellData.data.id;
    const propertyDetail: PropertyDetail = cellData.data[fieldName];
    
    const isQuantitative = this.dataSourceConfig.isQuantitativeProperty(propertyDetail, fieldName);
    
    // ii) Update the property detail object based on property type
    let updatedQtyValue: any = null;
    
    if (isQuantitative) {
      // For quantitative properties, explicitly update the property detail
      const originalValue = propertyDetail.originalValue;
      
      // Update the property detail object with the specified structure
      propertyDetail.originalValue = null;
      propertyDetail.value = originalValue;  // Reset to the original calculated value
      propertyDetail.isManuallyEdited = false;
      
      updatedQtyValue = originalValue;
    } else {
    
    }
    
    // Create the restore request to send to the backend
    const restoreRequest: RestoreTakeoffQuantity = {
      id: itemId,
      fieldName: fieldName,
      updatedQtyValue: updatedQtyValue
    };
    
    // Dispatch the action to restore the quantity
    this.quantityTakeoffManagerFacade.restoreQuantity(restoreRequest);
  }
}
