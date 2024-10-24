import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CheckboxDropdownConfig, FacetsItem } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-checkbox-dropdown',
  templateUrl: './checkbox-dropdown.component.html',
  styleUrl: './checkbox-dropdown.component.scss',
})
export class CheckboxDropdownComponent {
  @Input() config: CheckboxDropdownConfig;
  @Output() selectionChange: EventEmitter<FacetsItem> = new EventEmitter<FacetsItem>();
  @Output() toggleSelection: EventEmitter<boolean> = new EventEmitter<boolean>();
  dropdownOpen = false;
  private allSelected: boolean = true;

  get chevronIcon() {
    return (
      'chevron-icon ' +
      'chevron-down-' +
      (this.dropdownOpen ? 'white' : 'black') +
      (this.dropdownOpen ? ' chevron-icon-up' : '')
    );
  }

  get selectedItemsText() {
    return this.allItemsActive || this.allItemsNotActive
      ? 'All'
      : this.activeItems?.length === 1
        ? this.activeItems[0]?.name
        : this.activeItems?.length;
  }

  get allItemsActive() {
    return this.config?.items?.every((item) => item.active);
  }

  get allItemsNotActive() {
    return this.config?.items?.every((item) => !item.active);
  }

  get activeItems() {
    return this.config?.items?.filter((item) => item.active);
  }

  handleItemClick(item) {
    this.selectionChange.emit({
      ...item,
      active: !item.active,
    });
  }

  toggleItemsSelection(): void {
    if (this.allItemsActive) {
      this.allSelected = false;
    } else {
      this.allSelected = true;
    }
    this.toggleSelection.emit(this.allSelected);
  }
}
