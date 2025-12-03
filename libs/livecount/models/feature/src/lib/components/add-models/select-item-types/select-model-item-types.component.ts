import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { ItemType, ItemTypeGroup } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Component({
  selector: 'mep-select-model-item-types',
  templateUrl: './select-model-item-types.component.html',
  styleUrls: ['./select-model-item-types.component.scss'],
  standalone: false,
})
export class SelectModelItemTypesComponent implements OnInit {
  @Output() itemTypeSelectionChanged = new EventEmitter<ItemType[]>();

  // Flat list (legacy mode)
  itemTypes: ItemType[] = [];
  selectedItemTypes: ItemType[] = [];
  allItemTypesSelected = true;

  // Grouped list (new MEP mode)
  itemTypeGroups: ItemTypeGroup[] = [];
  hasMEPItemTypesFlag = false;

  constructor(
    private readonly quantityTakeoffService: QuantityTakeoffService,
    private readonly featureFlagsApi: FeatureFlagsApi
  ) {}
 
  ngOnInit() {
    this.hasMEPItemTypesFlag = this.featureFlagsApi.getFlagStatus('LC_3DQTO_ItemTypesMEP')();

    if (this.hasMEPItemTypesFlag) {
      this.initializeGroupedItemTypes();
    } else {
      this.initializeFlatItemTypes();
    }
  }

  private initializeFlatItemTypes(): void {
    this.itemTypes = this.quantityTakeoffService.getItemTypes();
    // Initialize with all items selected
    this.selectedItemTypes = [...this.itemTypes];
    this.allItemTypesSelected = true;
    // Emit initial selection
    this.emitSelectedItemTypesChange();
  }

  private initializeGroupedItemTypes(): void {
    this.itemTypeGroups = this.quantityTakeoffService.getItemTypesGrouped();

    // Initialize all items as selected
    this.selectedItemTypes = this.getAllGroupedItemTypes();
    this.allItemTypesSelected = true;
    this.emitSelectedItemTypesChange();
  }

  private getAllGroupedItemTypes(): ItemType[] {
    return this.itemTypeGroups.reduce((acc, group) => acc.concat(group.items), [] as ItemType[]);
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
      const allItems = this.hasMEPItemTypesFlag ? this.getAllGroupedItemTypes() : this.itemTypes;
      this.allItemTypesSelected = allItems.every((type) =>
        this.selectedItemTypes.some((selected) => selected.id === type.id)
      );
      // Update group selection state
      if (this.hasMEPItemTypesFlag) {
        this.syncGroupCheckboxStates();
      }
    } else if (!checked) {
      this.selectedItemTypes = this.selectedItemTypes.filter((selected) => selected.id !== itemType.id);
      // Ensure Select All is unchecked when any item is deselected
      this.allItemTypesSelected = false;
      // Update group selection state
      if (this.hasMEPItemTypesFlag) {
        this.syncGroupCheckboxStates();
      }
    }

    // Emit the updated selection
    this.emitSelectedItemTypesChange();
  }

  toggleSelectAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.allItemTypesSelected = checked;

    if (this.hasMEPItemTypesFlag) {
      this.selectedItemTypes = checked ? this.getAllGroupedItemTypes() : [];
      // Update all groups
      this.itemTypeGroups.forEach((group) => {
        group.selected = checked;
      });
    } else {
      this.selectedItemTypes = checked ? [...this.itemTypes] : [];
    }

    this.emitSelectedItemTypesChange();
  }

  toggleGroupExpansion(group: ItemTypeGroup): void {
    group.expanded = !group.expanded;
  }

  handleGroupCheckboxToggle(group: ItemTypeGroup, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    group.selected = checked;

    if (checked) {
      // Add all items from this group
      group.items.forEach((item) => {
        if (!this.isItemTypeSelected(item)) {
          this.selectedItemTypes = [...this.selectedItemTypes, item];
        }
      });
    } else {
      // Remove all items from this group
      const groupItemIds = group.items.map((item) => item.id);
      this.selectedItemTypes = this.selectedItemTypes.filter((selected) => !groupItemIds.includes(selected.id));
    }

    // Update select all state
    this.allItemTypesSelected = this.selectedItemTypes.length === this.getAllGroupedItemTypes().length;
    this.emitSelectedItemTypesChange();
  }

  private syncGroupCheckboxStates(): void {
    this.itemTypeGroups.forEach((group) => {
      const allGroupItemsSelected = group.items.every((item) => this.isItemTypeSelected(item));
      group.selected = allGroupItemsSelected;
    });
  }

  private emitSelectedItemTypesChange(): void {
    // Emit only the currently selected item types
    this.itemTypeSelectionChanged.emit(this.selectedItemTypes);
  }
}
