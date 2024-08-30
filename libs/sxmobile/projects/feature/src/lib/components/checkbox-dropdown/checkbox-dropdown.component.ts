import { Component, ElementRef, EventEmitter, Input, OnDestroy, Output, Renderer2 } from '@angular/core';

@Component({
  selector: 'mep-checkbox-dropdown',
  templateUrl: './checkbox-dropdown.component.html',
  styleUrl: './checkbox-dropdown.component.scss',
})
export class CheckboxDropdownComponent implements OnDestroy {
  @Input() config: any;
  @Output() selectionChange: EventEmitter<[]> = new EventEmitter<[]>();
  dropdownOpen = false;
  private documentClickListener: () => void;

  constructor(private el: ElementRef, private renderer: Renderer2) {
    this.documentClickListener = this.renderer.listen('document', 'click', (event: MouseEvent) => {
      this.onClickOutside(event);
    });
  }

  onClickOutside(event: MouseEvent) {
    if (this.dropdownOpen && !this.el.nativeElement.contains(event.target)) {
      this.dropdownOpen = false;
    }
  }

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
    if (this.allItemsNotActive) {
      this.config.items = this.config.items.map((item) => {
        item.active = true;
        return item;
      });
    }
    this.selectionChange.emit(this.activeItems);
  }

  ngOnDestroy() {
    // Call the function to remove the event listener
    if (this.documentClickListener) {
      this.documentClickListener();
    }
  }
}
