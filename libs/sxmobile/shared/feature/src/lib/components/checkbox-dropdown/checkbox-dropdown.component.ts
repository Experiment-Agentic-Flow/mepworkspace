import { AfterViewInit, Component, ElementRef, EventEmitter, Input, Output, Renderer2, ViewChild } from '@angular/core';
import { CheckboxDropdownConfig, FacetsItem } from '@hcworkspace/sxmobile/projects/model';
import { isEqual } from 'lodash';

@Component({
  selector: 'mep-checkbox-dropdown',
  templateUrl: './checkbox-dropdown.component.html',
  styleUrl: './checkbox-dropdown.component.scss',
})
export class CheckboxDropdownComponent implements AfterViewInit {
  allSelected: boolean = true;
  initialConfig: CheckboxDropdownConfig;
  @Input() config: CheckboxDropdownConfig;
  @Output() selectionChange: EventEmitter<FacetsItem[]> = new EventEmitter<FacetsItem[]>();
  @Output() toggleSelection: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() changeDropdownOpen: EventEmitter<boolean> = new EventEmitter<boolean>();
  @ViewChild('toggleBtnOuterWrapper') toggleBtnOuterWrapper: ElementRef;
  @ViewChild('toggleBtnInnerWrapper') toggleBtnInnerWrapper: ElementRef;
  @ViewChild('toggleBtnText') toggleBtnText: ElementRef;
  @ViewChild('toggleBtnIcon') toggleBtnIcon: ElementRef;
  @ViewChild('menu') menu: ElementRef;
  targetClassName: string;

  get chevronIcon() {
    return (
      this.targetClassName +
      ' chevron-icon ' +
      'chevron-down-' +
      (this.config.dropdownOpen ? 'white' : 'black') +
      (this.config.dropdownOpen ? ' chevron-icon-up' : '')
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

  ngAfterViewInit() {
    if (this.config?.id) {
      this.targetClassName = this.config.id;
    }
  }

  onClickOutside() {
    this.renderer.listen('window', 'click', (e: Event) => {
      if (
        this.config.dropdownOpen &&
        e.target !== this.toggleBtnOuterWrapper.nativeElement &&
        e.target !== this.toggleBtnInnerWrapper.nativeElement &&
        e.target !== this.toggleBtnText.nativeElement &&
        e.target !== this.toggleBtnIcon.nativeElement &&
        !this.eRef.nativeElement.contains(e.target) &&
        !this.menu?.nativeElement.contains(e.target) &&
        [...e.target['classList']].findIndex((className) =>  className === this.targetClassName) === -1
      ) {
        this.changeDropdownOpen.emit(false);
        if (this.hasChanges()) {
          this.selectionChange.emit(this.config.items);
        }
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

  hasChanges() {
    return this.initialConfig?.items && this.config?.items && !isEqual(this.initialConfig.items, this.config.items);
  }

  dropdownBtnClick() {
    const dropdownOpen = !this.config.dropdownOpen;
    this.changeDropdownOpen.emit(dropdownOpen);
    if (!dropdownOpen && this.hasChanges()) {
      this.selectionChange.emit(this.config.items);
    }
    this.initialConfig = { ...this.config };
  }
}
