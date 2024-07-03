import { Component, EventEmitter, Output } from '@angular/core';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../../transloco.scope';

@Component({
  selector: 'mep-select-model-item-types',
  templateUrl: './select-model-item-types.component.html',
  styleUrls: ['./select-model-item-types.component.scss'],
})
export class SelectModelItemTypesComponent {
  @Output() close = new EventEmitter();
  @Output() continue = new EventEmitter<string[]>();
  description: string;
  itemTypes: ItemType[] = [];
  selectedItemTypes: ItemType[] = [];

  constructor(private quantityTakeoffService: QuantityTakeoffService, private translocoService: TranslocoService) {
    this.description = this.translocoService.translate(`${featureScopeName}.newModelList.selectItemTypes.description`);
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    this.selectedItemTypes = this.itemTypes;
  }

  itemTypeSelectionChanged(itemType: ItemType, event) {
    if (event.target.checked && this.selectedItemTypes.findIndex(item => item.id == itemType.id) === -1) {
      this.selectedItemTypes.push(itemType);
    } else if (!event.target.checked) {
      this.selectedItemTypes = this.selectedItemTypes.filter((type) => type.id !== itemType.id);
    }
  }

  cancelSelectModelModal() {
    this.close.emit();
  }

  onContinueToSelectProperties() {
    this.continue.emit(this.selectedItemTypes.map((type) => type.id));
  }
}
