import { Component, Input, EventEmitter, Output, OnInit, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { Subject } from 'rxjs';
import { BaseDropdown } from '../bs-dropdown/base-dropdown/base-dropdown';
import { TranslocoService } from '@jsverse/transloco';
import { NgClass, NgStyle } from '@angular/common';
import { AngularSvgIconModule } from 'angular-svg-icon';
import { ClickOnEnterOrSpaceDirective } from '@hcworkspace/ecui/utils-common';

export interface TitleBarItem {
  id: string;
  name: string;
}

// This was copied from "toolbar-dropdown.component.ts"
// That component had nothing to do with the toolbar.
// And that component was written specifically for displaying over the estimate grid.
// This is a more general version of that component, with a more appropriate name.

@Component({
  selector: 'titlebar-dropdown',
  templateUrl: './titlebar-dropdown.component.html',
  styleUrls: [
    './titlebar-dropdown.component.scss',
    './../bs-dropdown/base-dropdown/base-dropdown.css',
    './../bs-combobox/bs-combobox.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NgClass, AngularSvgIconModule, ClickOnEnterOrSpaceDirective, NgStyle],
})
export class TitleBarDropdownComponent extends BaseDropdown implements OnInit, OnDestroy {
  public selectedItem: TitleBarItem;
  @Input('selectedItem') set setSelectedItem(value: TitleBarItem) {
    this.selectedItem = value;
    this.selectedItemName = this.selectedItem ? this.selectedItem.name : '';
    //this.selectedItemName = FieldUtils.toLocaleUpperCase(this.selectedItemName);

    let title = this.translation.translate('appName');
    if (this.selectedItemName) {
      title += ' - ' + this.selectedItemName;
    }

    document.title = title;
  }

  @Input() listOfItems: TitleBarItem[] = [];
  @Input() isHeader = false; // No sure exactly what this is for, copied from ToolBarDropdownComponent
  @Input() labelNavigateBack = '';
  @Input() labelNumberOfItems = '';
  @Input() labelSwitchItem = '';

  @Output() focusout = new EventEmitter();
  @Output() focus = new EventEmitter();
  @Output() idSelected = new EventEmitter<string>();
  @Output() backSelected = new EventEmitter();

  selectedItemName = '';

  // Copied from combo-box
  focused = false;

  // May follow simple-text-input's
  get borderBottom() {
    return this.focused ? '2px solid #009AD9' : 'none';
  }

  private unsubscribe = new Subject<void>();

  constructor(private translation: TranslocoService) {
    super();
  }

  ngOnInit() {
    if (this.isHeader) {
      this.iconClass = 'header-icon';
    }
  }

  ngOnDestroy() {
    this.unsubscribe.next();
    this.unsubscribe.complete();
  }

  onFocusOut(event: FocusEvent) {
    const elem = document.getElementById(this.id);
    if (!event || event.relatedTarget === null || !elem?.contains(event.relatedTarget as HTMLElement)) {
      this.focused = false;
      this.focusout.emit();
      if (this.isHeader) {
        const dropdownList = document.getElementById(this.id + 'List');
        if (dropdownList && dropdownList.classList.contains('show')) {
          dropdownList.classList.remove('show');
        }
      }
    } else {
      this.focused = true;
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
  }

  onFocus() {
    this.focused = true;
    this.focus.emit();
  }

  restrictDropDownClose(event: MouseEvent) {
    event.stopPropagation();
  }

  navigateToItem(id: string) {
    if (id === this.selectedItem.id || !this.idSelected) {
      return;
    }
    const dropdown = document.getElementById(this.id + 'List');
    if (dropdown && dropdown.classList.contains('show')) {
      dropdown.classList.remove('show');
    }
    this.idSelected.emit(id);
  }

  navigateBack() {
    if (this.backSelected) {
      this.backSelected.emit();
      const dropdown = document.getElementById(this.id + 'List');
      if (dropdown && dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
      }
    }
  }

  toggleHeaderDropdown() {
    const dropdownList = document.getElementById(this.id + 'List');
    if (dropdownList) {
      dropdownList.classList.toggle('show');
    }
  }
}
