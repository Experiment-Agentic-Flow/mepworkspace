import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mep-checkbox-dropdown',
  templateUrl: './checkbox-dropdown.component.html',
  styleUrl: './checkbox-dropdown.component.scss',
})
export class CheckboxDropdownComponent {
  @Input() config: any;
  @Output() selectionChange: EventEmitter<[]> = new EventEmitter<[]>();
  dropdownOpen = false;

  get selectedItemsText() {
    return this.allItemsActive || this.allItemsNotActive
      ? 'All'
      : this.activeItems?.length === 1
        ? this.activeItems[0]?.text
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
    item.active = !item.active;
    this.selectionChange.emit(this.activeItems);
  }
}
