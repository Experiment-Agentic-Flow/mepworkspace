import {
  Component,
  effect,
  EventEmitter,
  Output,
  signal,
  WritableSignal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  getItemTypesByIndustry,
  getItemTypesOrGroupsByIndustry,
  ItemType,
  ItemTypeGroup,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoDirective } from '@jsverse/transloco';

@Component({
  selector: 'mep-select-model-item-types',
  standalone: true,
  templateUrl: './select-model-item-types.component.html',
  styleUrls: ['./select-model-item-types.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CommonModule, TranslocoDirective],
})
export class SelectModelItemTypesComponent {
  @Output() itemTypeSelectionChanged = new EventEmitter<ItemType[]>();

  selectedItemTypes: WritableSignal<ItemType[]> = signal([]);
  allApplicableItemTypes: string[] = [];
  allItemTypesSelected = true;
  allItemTypeGroups: Array<ItemType | ItemTypeGroup> = [];

  constructor(private readonly estimatesApi: EstimatesApi) {
    effect(() => {
      const industry = this.estimatesApi.selectedEstimateIndustry();
      this.allApplicableItemTypes = getItemTypesByIndustry(industry, true);
      this.allItemTypeGroups = getItemTypesOrGroupsByIndustry(industry);
      this.selectedItemTypes.set(this.allApplicableItemTypes.map((typeId) => ({ id: typeId, name: typeId })));
    });

    effect(() => {
      const selectedTypes = this.selectedItemTypes();
      this.allItemTypesSelected = selectedTypes.length === this.allApplicableItemTypes.length;
      this.itemTypeSelectionChanged.emit(selectedTypes);
    });
  }

  isItemTypeSelected(itemType: ItemType): boolean {
    return this.selectedItemTypes().some((selected) => selected.id === itemType.id);
  }

  isItemTypeGroupSelected(group: ItemTypeGroup): boolean {
    return group.items.every((item) => this.selectedItemTypes().some((selected) => selected.id === item.id));
  }

  toggleItemTypeSelection(itemType: ItemType, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      this.selectedItemTypes.set([...this.selectedItemTypes(), itemType]);
    } else {
      this.selectedItemTypes.set(this.selectedItemTypes().filter((selected) => selected.id !== itemType.id));
    }
  }

  toggleItemTypeGroupSelection(group: ItemTypeGroup, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      const newSelections = group.items.filter(
        (item) => !this.selectedItemTypes().some((selected) => selected.id === item.id)
      );
      this.selectedItemTypes.set([...this.selectedItemTypes(), ...newSelections]);
    } else {
      this.selectedItemTypes.set(
        this.selectedItemTypes().filter((selected) => !group.items.some((item) => item.id === selected.id))
      );
    }
  }

  toggleSelectAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      this.selectedItemTypes.set(this.allApplicableItemTypes.map((typeId) => ({ id: typeId, name: typeId })));
    } else {
      this.selectedItemTypes.set([]);
    }
  }

  toggleGroupExpansion(group: ItemTypeGroup): void {
    group.expanded = !group.expanded;
  }
}
