import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';

@Component({
  selector: 'mep-select-model-item-types',
  templateUrl: './select-model-item-types.component.html',
  styleUrls: ['./select-model-item-types.component.scss'],
  standalone: false,
})
export class SelectModelItemTypesComponent implements OnInit {
  @Output() itemTypeSelectionChanged = new EventEmitter<ItemType[]>();

  itemTypes: ItemType[] = [];
  selectedItemTypes: ItemType[] = [];
  allItemTypesSelected = true;

  constructor(private readonly quantityTakeoffService: QuantityTakeoffService) {}

  ngOnInit() {
    // Get all item types
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    // Initialize with all items selected
    this.selectedItemTypes = [...this.itemTypes];
    this.allItemTypesSelected = true;
    // Emit initial selection
    this.emitSelectedItemTypesChange();
  }

  isItemTypeSelected(itemType: ItemType): boolean {
    // Check if the item type is in the selectedItemTypes array
    return this.selectedItemTypes.some((selected) => selected.id === itemType.id);
  }

  toggleItemTypeSelection(itemType: ItemType, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked && !this.isItemTypeSelected(itemType)) {
      this.selectedItemTypes = [...this.selectedItemTypes, itemType];
      // Check if all items are now selected
      this.allItemTypesSelected = this.itemTypes.every(type => 
        this.selectedItemTypes.some(selected => selected.id === type.id)
      );
    } else if (!checked) {
      this.selectedItemTypes = this.selectedItemTypes.filter((selected) => selected.id !== itemType.id);
      // Ensure Select All is unchecked when any item is deselected
      this.allItemTypesSelected = false;
    }

    // Emit the updated selection
    this.emitSelectedItemTypesChange();
  }

  toggleSelectAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.allItemTypesSelected = checked;
    this.selectedItemTypes = checked ? [...this.itemTypes] : [];
    this.emitSelectedItemTypesChange();
  }

  private emitSelectedItemTypesChange(): void {
    // Emit only the currently selected item types
    this.itemTypeSelectionChanged.emit(this.selectedItemTypes);
  }
}
