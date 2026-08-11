import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  Renderer2,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CheckboxDropdownConfig, FacetsItem } from '@hcworkspace/sxmobile/projects/model';
import { isEqual } from 'lodash';

@Component({
  selector: 'mep-checkbox-dropdown',
  templateUrl: './checkbox-dropdown.component.html',
  styleUrl: './checkbox-dropdown.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CheckboxDropdownComponent {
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

  get chevronIcon() {
    return (
      this.config?.id +
      ' chevron-icon ' +
      'icon-chevron-down-' +
      (this.config.dropdownOpen ? 'white' : 'black') +
      (this.config.dropdownOpen ? ' chevron-icon-up' : '')
    );
  }

  get selectedItemsText() {
    if (this.allItemsActive || this.allItemsNotActive) return 'All';
    if (this.activeItems?.length === 1) return this.activeItems[0]?.name;
    return this.activeItems?.length || 0;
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

  get getLeftPosition() {
    return this.eRef?.nativeElement?.getBoundingClientRect()?.left;
  }

  constructor(
    private readonly renderer: Renderer2,
    private readonly eRef: ElementRef
  ) {
    this.onClickOutside();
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
        [...e.target['classList']].findIndex((className) => className === this.config?.id) === -1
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
