import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { BaseCellTemplateComponent, MEPExtensionMethods } from '@hcworkspace/shared/user-interface/mep-grid';
import { QuantityTakeoffManagerFacade } from '@hcworkspace/livecount/quantity-takeoff/data-access';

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

  itemTypeChanged(cell, event: any) {
    let itemType: string = event.value;
    cell.setValue(itemType);
    this.quantityTakeoffManagerFacade.itemTypeUpdated(itemType);
  }

  hasAnnotation = (data) => {
    let quantitiesHasAnnotations = Object.values(data).filter(
      (value) => value && typeof value === 'object' && value.hasOwnProperty('annotationId') && value['annotationId']
    );
    return quantitiesHasAnnotations.length >= 1;
  };

  isElement(data) {
    return data.parentId !== null;
  }
}
