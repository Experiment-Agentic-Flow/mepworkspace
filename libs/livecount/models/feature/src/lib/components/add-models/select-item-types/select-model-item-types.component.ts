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
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    this.selectedItemTypes = [...this.itemTypes];
    this.selectAllChecked = true;

    this.emitSelectionChange();
  }

  isItemTypeSelected(itemType: ItemType): boolean {
    return this.selectedItemTypes.some((t) => t.id === itemType.id);
  }

  onItemTypeSelectionChanged(itemType: ItemType, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    if (checked && !this.selectedItemTypes.find((t) => t.id === itemType.id)) {
      this.selectedItemTypes.push(itemType);
    } else if (!checked) {
      this.selectedItemTypes = this.selectedItemTypes.filter((t) => t.id !== itemType.id);
    }
    this.emitSelectionChange();
  }

  onSelectAllChanged(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectAllChecked = checked;
    this.selectedItemTypes = checked ? [...this.itemTypes] : [];
    this.emitSelectionChange();
  }

  private emitSelectionChange(): void {
    this.selectionChange.emit(this.selectedItemTypes);
  }
}
