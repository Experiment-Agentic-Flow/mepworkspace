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
  @Output() selectionChange = new EventEmitter<ItemType[]>();

  itemTypes: ItemType[] = [];
  selectedItemTypes: ItemType[] = [];
  selectAllChecked = true;

  constructor(private readonly quantityTakeoffService: QuantityTakeoffService) {}

  ngOnInit() {
    // Get all item types
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    // Initialize with all items selected
    this.selectedItemTypes = [...this.itemTypes];
    this.selectAllChecked = true;
    // Emit initial selection
    this.emitSelectionChange();
  }

  isItemTypeSelected(itemType: ItemType): boolean {
    // Check if the item type is in the selectedItemTypes array
    return this.selectedItemTypes.some((selected) => selected.id === itemType.id);
  }

  onItemTypeSelectionChanged(itemType: ItemType, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked && !this.isItemTypeSelected(itemType)) {
      this.selectedItemTypes = [...this.selectedItemTypes, itemType];
    } else if (!checked) {
      this.selectedItemTypes = this.selectedItemTypes.filter((selected) => selected.id !== itemType.id);
    }

    // Update selectAll checkbox state
    this.selectAllChecked = this.selectedItemTypes.length === this.itemTypes.length;

    // Emit the updated selection
    this.emitSelectionChange();
  }

  onSelectAllChanged(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectAllChecked = checked;
    this.selectedItemTypes = checked ? [...this.itemTypes] : [];
    this.emitSelectionChange();
  }

  private emitSelectionChange(): void {
    // Emit only the currently selected item types
    this.selectionChange.emit(this.selectedItemTypes);
  }
}
