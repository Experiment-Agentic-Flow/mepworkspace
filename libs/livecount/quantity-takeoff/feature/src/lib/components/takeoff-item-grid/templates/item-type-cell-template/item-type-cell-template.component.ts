import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-item-type-cell-template',
  templateUrl: './item-type-cell-template.component.html',
  styleUrls: ['./item-type-cell-template.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ItemTypeCellTemplateComponent extends BaseCellTemplateComponent {
  @Input() extensionMethods: MEPExtensionMethods;
  @Input() isGroupingApplied: boolean;

  constructor(private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade) {
    super();
  }

  getLookupDataSource = (rowData) => {
    return super.loadCellLookupData(rowData);
  };

  itemTypeChanged(event: any) {
    let itemType: QuantityTakeoffItemType = event.value;
    this.quantityTakeoffManagerFacade.itemTypeUpdated(itemType);
  }

  hasAnnotation = (data) => {
    let quantitiesHasAnnotations = Object.values(data).filter(
      (value) => value && typeof value === 'object' && value.hasOwnProperty('annotationId') && value['annotationId']
    );
    return quantitiesHasAnnotations.length >= 1;
  };
}
