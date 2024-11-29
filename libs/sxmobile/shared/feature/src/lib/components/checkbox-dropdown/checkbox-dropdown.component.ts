import { Component, ElementRef, EventEmitter, Input, Output, Renderer2, ViewChild } from '@angular/core';
import { CheckboxDropdownConfig, FacetsItem } from '@hcworkspace/sxmobile/projects/model';

@Component({
  selector: 'mep-checkbox-dropdown',
  templateUrl: './checkbox-dropdown.component.html',
  styleUrl: './checkbox-dropdown.component.scss',
})
export class CheckboxDropdownComponent {
  dropdownOpen = false;
  allSelected: boolean = true;
  @Input() config: CheckboxDropdownConfig;
  @Output() selectionChange: EventEmitter<FacetsItem[]> = new EventEmitter<FacetsItem[]>();
  @Output() toggleSelection: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('toggleButton') toggleButton: ElementRef;
  @ViewChild('toggleButtonDiv') toggleButtonDiv: ElementRef;
  @ViewChild('toggleButtonSpan') toggleButtonSpan: ElementRef;
  @ViewChild('toggleButtonIcon') toggleButtonIcon: ElementRef;
  @ViewChild('menu') menu: ElementRef;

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

  constructor(
    private renderer: Renderer2,
    private eRef: ElementRef
  ) {
    this.onClickOutside();
  }

  onClickOutside() {
    this.renderer.listen('window', 'click', (e: Event) => {
      if (
        this.dropdownOpen &&
        e.target !== this.toggleButton.nativeElement &&
        e.target !== this.toggleButtonDiv.nativeElement &&
        e.target !== this.toggleButtonSpan.nativeElement &&
        e.target !== this.toggleButtonIcon.nativeElement &&
        !this.eRef.nativeElement.contains(e.target) &&
        !this.menu.nativeElement.contains(e.target) &&
        [...e.target['classList']].findIndex(
          (className) =>
            className === 'dropdown-checkbox-icon' ||
            className === 'checkbox-dropdown-item-text' ||
            className === 'checkbox-dropdown-item'
        ) === -1
      ) {
        this.dropdownOpen = false;
        this.selectionChange.emit(this.config.items);
      }
    });
  }

  handleItemClick(item) {
    this.config.items = this.config.items.map((dropdownItem) => {
      return dropdownItem.id === item.id ? { ...dropdownItem, active: !dropdownItem.active } : dropdownItem;
    });
  }

  toggleItemsSelection(): void {
    this.allSelected = !this.allItemsActive;
    this.toggleSelection.emit(this.allSelected);
  }
}
