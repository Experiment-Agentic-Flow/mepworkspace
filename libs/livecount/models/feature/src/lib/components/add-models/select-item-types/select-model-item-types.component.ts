import { Component, EventEmitter, Output } from '@angular/core';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-select-model-item-types',
  templateUrl: './select-model-item-types.component.html',
  styleUrls: ['./select-model-item-types.component.scss'],
})
export class SelectModelItemTypesComponent {
  @Output() close = new EventEmitter();
  itemTypes: ItemType[] = [];

  constructor(private quantityTakeoffService: QuantityTakeoffService) {
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
  }

  cancelAddModelsModal() {
    this.close.emit();
  }

  onContinueToAddItemTypes() {
    this.close.emit();
  }

  addModels() {
    this.close.emit();
  }
}
