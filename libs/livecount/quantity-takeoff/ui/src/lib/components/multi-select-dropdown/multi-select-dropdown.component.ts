import {
  Component,
  CUSTOM_ELEMENTS_SCHEMA,
  EventEmitter,
  Input,
  Output,
  inject,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { DxButtonModule, DxScrollViewModule } from 'devextreme-angular';
import {
  FilterableItem,
  FilterableItemSelectionEvent,
  FilterCategoryType,
} from '@hcworkspace/livecount/quantity-takeoff/model';

@Component({
  selector: 'mep-multi-select-dropdown',
  templateUrl: './multi-select-dropdown.component.html',
  styleUrls: ['./multi-select-dropdown.component.scss'],
  standalone: true,
  imports: [CommonModule, TranslocoModule, DxButtonModule, DxScrollViewModule],
  changeDetection: ChangeDetectionStrategy.Eager,
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
})
export class MultiSelectDropdownComponent {
  @Input() dataSource: FilterableItem[] = [];
  @Input() filterCategory: FilterCategoryType = FilterCategoryType.Models;
  @Output() filterSelectionApplied = new EventEmitter<FilterableItemSelectionEvent>();
  @Output() opened = new EventEmitter<void>();
  dropdownOpen: boolean = false;
  allSelected: boolean = true;
  previousSelectedStates: { id: string; selected: boolean }[] = [];

  private readonly translocoService = inject(TranslocoService);

  get selectedItemsCount(): string {
    const selectedItemsCount = this.dataSource?.filter((m) => m.selected).length;
    if (selectedItemsCount === this.dataSource?.length) {
      return this.translocoService.translate('quantityTakeoffUi.filterDropdown.all');
    }
    return `${selectedItemsCount}`;
  }

  get isAnyModelSelected(): boolean {
    return this.dataSource?.some((model) => model.selected);
  }

  onToggleDropdown() {
    if (!this.dropdownOpen) {
      // Store id and selected state for each field
      this.previousSelectedStates = this.dataSource.map((field) => ({ id: field.id, selected: field.selected }));
      this.allSelected = this.dataSource.every((field) => field.selected);
      this.opened.emit();
    }
    this.dropdownOpen = !this.dropdownOpen;
  }

  close() {
    this.dropdownOpen = false;
  }

  onSelectAllToggled(e) {
    this.allSelected = e.target.checked;
    this.dataSource.forEach((field) => {
      field.selected = this.allSelected;
    });
  }

  onChange(item: FilterableItem, event: any) {
    if (event.target.checked) {
      item.selected = true;
    } else {
      item.selected = false;
    }
    this.allSelected = this.dataSource.every((field) => field.selected);
  }

  onApplyFields() {
    const filteredItems = this.dataSource.filter((field) => field.selected);
    this.filterSelectionApplied.emit({
      type: this.filterCategory,
      items: filteredItems,
    });
    this.close();
  }

  onCancelSelection() {
    this.dataSource.forEach((field) => {
      const prev = this.previousSelectedStates.find((item) => item.id === field.id);
      if (prev) {
        field.selected = prev.selected;
      }
    });
    this.allSelected = this.dataSource.every((field) => field.selected);
    this.close();
  }
}
