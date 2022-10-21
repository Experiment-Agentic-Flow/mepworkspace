/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { SearchFilter } from '../model/search-filter';

@Component({
  selector: 'mep-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.scss'],
})
export class DropdownComponent implements OnInit {
  @Input() searchFilter: SearchFilter = { placeholder: '', items: [], filterProperty: '' };
  @Input() isDisabled: boolean;
  @Output() selectedOption: EventEmitter<SearchFilter> = new EventEmitter<SearchFilter>();

  textValue: string;
  toggleShow: boolean;

  constructor() {}

  ngOnInit(): void {
    this.textValue = this.searchFilter.placeholder;
  }

  /**
   * On select option event
   * @param event
   */
  onSelect(event: any) {
    this.textValue = event;
    this.selectedOption.emit({ ...this.searchFilter, selectedValue: event });
    this.toggleShowOptions(false);
  }

  /**
   * Resets text value
   */
  resetValue() {
    this.textValue = this.searchFilter.placeholder;
    this.selectedOption.emit({ ...this.searchFilter, selectedValue: undefined });
    if (this.toggleShow) {
      this.toggleShowOptions(false);
    }
  }

  /**
   * Toggle show/hide options block
   * @param setValue if set will set the toggle to the value
   */
  toggleShowOptions(setValue: boolean = undefined) {
    if (setValue === undefined) {
      this.toggleShow = !this.toggleShow;
      return;
    }
    this.toggleShow = setValue;
  }
}
