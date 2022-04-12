/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Subject } from 'rxjs';
import { DropdownFilter, DropdownFilterItem } from '../../models/filter-dropdown';
import { FilterType } from '../../models/filter-type';
import * as util from '../../util';

@Component({
  selector: 'mep-dropdown',
  templateUrl: './dropdown.component.html',
  styleUrls: ['./dropdown.component.scss'],
})
export class DropdownComponent implements OnInit {
  @Input() set data(value: Array<DropdownFilterItem>) {
    this.assignDataSource(value);
    if (value && value.length != 0) {
      this.showLoadingScreen = false;
    } else {
      this.showLoadingScreen = value?.length == 0 ? false : true;
      this.disabled = true;
    }
  }
  @Input() filterData: DropdownFilter;
  @Input() resetFiltersSubject = new Subject<any>();
  @Input() disabled = false;
  @Output() selected = new EventEmitter<any>();

  label: string;
  dataSource: any;
  currentHtmlElement: any;
  dropdownContent: any;
  inputContains = true;
  currentValue: any;
  isGrouped = false;
  isCheckboxDropdown: boolean;

  searchModeOption = 'contains';
  searchExprOption = 'displayName';
  readonly searchTimeoutOption = 200;
  readonly minSearchLengthOption = 0;

  showLoadingScreen: boolean;

  constructor() {}

  ngOnInit(): void {
    this.initializeFilterData();
    this.resetFiltersSubject.subscribe(() => (this.currentValue = Array.isArray(this.currentValue) ? [] : undefined));
  }

  initializeFilterData() {
    if (!this.filterData) {
      return;
    }
    this.isGrouped = this.filterData.isGrouped;
    this.label = this.filterData.label;
    this.isCheckboxDropdown = this.filterData.filterType === FilterType.CheckboxDropdown;

    if (this.isGrouped) {
      this.dataSource = new DataSource({
        store: new ArrayStore({
          data: this.dataSource,
          key: 'id',
        }),
        group: [{ selector: this.filterData.groupName, desc: this.filterData.sortGroupsDescending }],
      });
    }
  }

  assignDataSource(values: Array<DropdownFilterItem>) {
    this.dataSource = values;

    if (this.isGrouped) {
      this.dataSource = new DataSource({
        store: new ArrayStore({
          data: values,
          key: 'id',
        }),
        group: [{ selector: this.filterData.groupName, desc: this.filterData.sortGroupsDescending }],
      });
    }
  }
  /**
   * Selects items
   */
  selectItem(event: any) {
    if (!event.previousValue && !event.value) {
      return;
    }
    if (event.value !== event.previousValue) {
      this.currentValue = event.value;
      this.selected.emit(event.value);
    }
  }

  /**
   * Input value change for dropdowns
   */
  inputValueChange(event: any, items: any[]) {
    event.component.open();
    this.currentHtmlElement = event.element;
    this.dropdownContent = document.querySelector(util.dropdownContent);
    this.inputContains = items.some((a) =>
      a.displayName.toUpperCase().includes(event.event.target.value.toUpperCase())
    );
    if (this.inputContains) {
      this.removeMarginDropdown();
    } else {
      this.addMarginDropdown();
    }
  }

  /**
   * Resets search text on close dropdowns
   */
  resetSearchTextOnCloseDropdown(element: any) {
    element.text = util.stringEmpty;
    if (element.instance.element() === this.currentHtmlElement) {
      this.inputContains = true;
      this.removeMarginDropdown();
    }
  }

  /**
   * Opens list
   */
  openList(event: any) {
    if (event.event.keyCode === util.keyCodes.Tab && !event.component.opened) {
      event.component.field().click();
      this.currentHtmlElement = event.element;
      this.dropdownContent = document.querySelector(util.dropdownContent);
      this.removeMarginDropdown();
    }
  }

  /**
   * Remove all margins from dropdown
   */
  private removeMarginDropdown() {
    if (this.currentHtmlElement) {
      this.currentHtmlElement.classList.remove(util.redMarginDropdown, util.noTopMarginDropdown);
      this.dropdownContent.classList.remove(util.redMarginDropdown, util.noTopMarginDropdown);
    }
  }

  /**
   * Add margins to dropdown
   */
  private addMarginDropdown() {
    if (this.currentHtmlElement) {
      this.currentHtmlElement.classList.add(util.redMarginDropdown, util.noTopMarginDropdown);
      this.dropdownContent.classList.add(util.redMarginDropdown, util.noTopMarginDropdown);
    }
  }

  /**
   * Displays red border
   */
  public displayRedBorder(event: any): boolean {
    return !!(
      event &&
      event.instance &&
      event.opened &&
      this.currentHtmlElement === event.instance.element() &&
      !this.inputContains
    );
  }
}
