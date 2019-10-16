/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChild } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Store, select } from '@ngrx/store';
import { DxSelectBoxComponent } from 'devextreme-angular';

import {
  Manufacturer,
  FilterItem,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import * as util from '@contentselectorworkspacenew/ps/util';

import {
  readD1Description,
  readD1
} from '@contentselectorworkspacenew/ps/util';

import '@contentselectorworkspacenew/shared/set-extend';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  @ViewChild('category', { static: false })
  categoriesDropdown: DxSelectBoxComponent;

  @ViewChild('manufacturer', { static: false })
  manufacturersDropdown: DxSelectBoxComponent;

  @ViewChild('diameter', { static: false })
  diametersDropdown: DxSelectBoxComponent;

  constructor(private readonly filtersStore: Store<fromPSState.FiltersState>) {}

  categories = new Array<FilterItem>();
  manufacturers = new Array<Manufacturer>();
  groupedDiameters: DataSource;

  currentCategory: FilterItem;
  currentManufacturer: FilterItem;
  currentDiameter: FilterItem;
  currentManufacturers = new Array<string>();

  currentCategoryEvent: DOMTokenList;
  dropdownContentCategory: DOMTokenList;
  currentManufacturerEvent: DOMTokenList;
  dropdownContentManufacturer: DOMTokenList;
  currentDiameterEvent: DOMTokenList;
  dropdownContentDiameter: DOMTokenList;

  searchModeOption = 'contains';
  searchExprOption: any = 'name';
  searchTimeoutOption = 200;
  minSearchLengthOption = 0;

  ngOnInit() {
    this.filtersStore.dispatch(fromPSShellAction.initiliazeFilters());

    this.filtersStore
      .pipe(select(fromPSState.getCategories))
      .subscribe(data => {
        this.categories = data;
      });

    this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        this.manufacturers = data;
      });

    this.filtersStore.pipe(select(fromPSState.getDiameters)).subscribe(data => {
      const diametersSet = new Set<Value>();

      if (!data) {
        return;
      }

      data.forEach(diam => {
        const d1SortingValue = diam[readD1];
        const d1Value = diam[readD1Description];

        if (d1SortingValue && d1Value) {
          const value = {
            value: d1Value,
            sortingValue: d1SortingValue
          };
          diametersSet.addValue(value);
        }
      });

      this.groupedDiameters = this.groupDiameters(
        Array.from(diametersSet.sort())
      );
    });
  }

  /**
   * Selects category
   */
  selectCategory(event: any) {
    if (event.value !== event.previousValue) {
      this.filtersStore.dispatch(
        fromPSShellAction.changeCategory({
          newCategory: event.value
        })
      );
    }
  }

  /**
   * Selects manufacturers
   */
  selectManufacturers(event: any) {
    if (event.value !== event.previousValue) {
      this.filtersStore.dispatch(
        fromPSShellAction.changeManufacturers({
          newManufacturers: event.value
        })
      );
    }
  }

  /**
   * Selects diameter
   */
  selectDiameter(event: any) {
    if (event.value !== event.previousValue) {
      this.filtersStore.dispatch(
        fromPSShellAction.changeDiameter({
          newDiameter: event.value
        })
      );
    }
  }

  /**
   * Groups diameters
   * @param diameters from state
   */
  private groupDiameters(diameters: Array<Value>): DataSource {
    diameters.forEach(element => {
      if (element.value && element.value.toUpperCase().includes('DN')) {
        element.type = 'DN';
      } else if (element.value && element.value.includes("''")) {
        element.type = 'Inches';
      } else {
        element.type = 'Milimeters';
      }
    });

    return new DataSource({
      store: new ArrayStore({
        data: diameters,
        key: 'value'
      }),
      group: [{ getter: 'type', desc: true }]
    });
  }

  /**
   * Search event
   */
  onSearch(event: any) {
    if (event.value !== event.previousValue) {
      this.filtersStore.dispatch(
        fromPSShellAction.changeTextSearch({
          newSearchedWord: event.value
        })
      );
    }
  }

  /**
   * Inputs value changefor categories
   */
  inputValueChangeforCategories(event: any) {
    this.currentCategoryEvent = event.element.classList;

    if (
      !this.categoriesDropdown.opened &&
      !this.currentCategoryEvent.contains(util.stateDisabled)
    ) {
      this.categoriesDropdown.instance.open();
    }

    this.dropdownContentCategory = document.querySelector(
      util.dropdownContent
    ).classList;

    const startsWith = this.categories.some(a =>
      a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())
    );

    if (startsWith) {
      this.removeMarginDropdown(
        this.currentCategoryEvent,
        this.dropdownContentCategory
      );
    } else {
      this.addMarginDropdown(
        this.currentCategoryEvent,
        this.dropdownContentCategory
      );
    }
  }

  /**
   * Inputs value changefor manufactures
   */
  inputValueChangeforManufacturer(event: any) {
    this.currentManufacturerEvent = event.element.classList;

    if (
      !this.manufacturersDropdown.opened &&
      !this.currentManufacturerEvent.contains(util.stateDisabled)
    ) {
      this.manufacturersDropdown.instance.open();
    }

    this.dropdownContentManufacturer = document.querySelector(
      util.dropdownContent
    ).classList;

    const startsWith = this.manufacturers.some(a =>
      a.name.toUpperCase().startsWith(event.event.target.value.toUpperCase())
    );

    if (startsWith) {
      this.removeMarginDropdown(
        this.currentManufacturerEvent,
        this.dropdownContentManufacturer
      );
    } else {
      this.addMarginDropdown(
        this.currentManufacturerEvent,
        this.dropdownContentManufacturer
      );
    }
  }

  /**
   * Inputs value changefor diameters
   */
  inputValueChangeforDiameter(event: any) {
    this.currentDiameterEvent = event.element.classList;

    if (
      !this.diametersDropdown.opened &&
      !this.currentDiameterEvent.contains(util.stateDisabled)
    ) {
      this.diametersDropdown.instance.open();
    }

    this.dropdownContentDiameter = document.querySelector(
      util.dropdownContent
    ).classList;

    // const startsWith = this.groupedDiameters.items.some(a =>
    //   a
    //     .toString()
    //     .toUpperCase()
    //     .startsWith(event.event.target.value.toUpperCase())
    // );

    // if (startsWith) {
    //   this.removeMarginDropdown(
    //     this.currentDiameterEvent,
    //     this.dropdownContentDiameter
    //   );
    // } else {
    //   this.addMarginDropdown(
    //     this.currentDiameterEvent,
    //     this.dropdownContentDiameter
    //   );
    // }
  }

  /**
   * Resets search text on close dropdown categories
   */
  resetSearchTextOnCloseDropdownCategories() {
    this.removeMarginDropdown(
      this.currentCategoryEvent,
      this.dropdownContentCategory
    );
  }

  /**
   * Resets search text on close dropdown manufacturers
   */
  resetSearchTextOnCloseDropdownManufacturers() {
    this.removeMarginDropdown(
      this.currentManufacturerEvent,
      this.dropdownContentManufacturer
    );
  }

  /**
   * Resets search text on close dropdown diameters
   */
  resetSearchTextOnCloseDropdownDiameters() {
    this.removeMarginDropdown(
      this.currentDiameterEvent,
      this.dropdownContentDiameter
    );
  }

  /**
   * Remove all margins from dropdown
   */
  removeMarginDropdown(
    currentEvent: DOMTokenList,
    dropdownContent: DOMTokenList
  ) {
    if (currentEvent) {
      currentEvent.remove(util.redMarginDropdown);
      dropdownContent.remove(util.redMarginDropdown, util.noTopMarginDropdown);
    }
  }

  /**
   * Add margins to dropdown
   */
  addMarginDropdown(currentEvent: DOMTokenList, dropdownContent: DOMTokenList) {
    if (currentEvent) {
      currentEvent.add(util.redMarginDropdown);
      dropdownContent.add(util.redMarginDropdown, util.noTopMarginDropdown);
    }
  }

  /**
   * Opens list
   */
  openList(filterComponent: any) {
    const timeout = 100;
    setTimeout(() => {
      if (!filterComponent.opened) {
        filterComponent.instance.open();
      }
    }, timeout);
  }
}
