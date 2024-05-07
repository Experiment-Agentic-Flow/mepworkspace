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
  @Output() continue = new EventEmitter<string[]>();
  itemTypes: ItemType[] = [];
  selectedItemTypes: ItemType[] = [];

  constructor(private quantityTakeoffService: QuantityTakeoffService) {
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    this.selectedItemTypes = this.itemTypes;
  }

  itemTypeSelectionChanged(itemType, event){
    if(event.target.checked && !this.selectedItemTypes.includes(itemType)){
      this.selectedItemTypes.push(itemType);
    } else {
      this.selectedItemTypes = this.selectedItemTypes.filter((type) => type.id !== itemType.id);
    }
  }

  cancelAddModelsModal() {
    this.close.emit();
  }

  onContinueToAddItemTypes() {
    this.continue.emit(this.selectedItemTypes.map((type) => type.id));
  }
}
