import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FacetsItem, FilterConfig } from '@hcworkspace/sxmobile/projects/model';
import { isEqual } from 'lodash';

@Component({
  selector: 'mep-checkbox-accordion',
  templateUrl: './checkbox-accordion.component.html',
  styleUrl: './checkbox-accordion.component.scss',
})
export class CheckboxAccordionComponent {
  allSelected: boolean = true;
  initialConfig: FilterConfig;
  @Input() config: FilterConfig;
  @Output() selectionChange: EventEmitter<FacetsItem[]> = new EventEmitter<FacetsItem[]>();
  @Output() toggleSelection: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() changeOpen: EventEmitter<boolean> = new EventEmitter<boolean>();

  get chevronIcon() {
    return (
      this.config?.id +
      ' chevron-icon ' +
      'icon-chevron-down-' +
      (this.config.listOpen ? 'white' : 'black') +
      (this.config.listOpen ? ' chevron-icon-up' : '')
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
    this.config.items = this.config.items.map((listItem) => {
      return listItem.id === item.id ? { ...listItem, active: !listItem.active } : listItem;
    });
  }

  toggleItemsSelection(): void {
    this.allSelected = !this.allItemsActive;
    this.toggleSelection.emit(this.allSelected);
  }

  hasChanges() {
    return this.initialConfig?.items && this.config?.items && !isEqual(this.initialConfig.items, this.config.items);
  }

  listBtnClick() {
    const listOpen = !this.config.listOpen;
    this.changeOpen.emit(listOpen);
    if (!listOpen && this.hasChanges()) {
      this.selectionChange.emit(this.config.items);
    }
    this.initialConfig = { ...this.config };

    // this.selectionChange.emit(this.config.items);
  }
}
