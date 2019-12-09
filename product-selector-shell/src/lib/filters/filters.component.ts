/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import Query from 'devextreme/data/query';
import { Store, select } from '@ngrx/store';

import {
  Manufacturer,
  FilterItem,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import * as util from '@contentselectorworkspacenew/ps/util';
import '@contentselectorworkspacenew/shared/set-extend';
import { FiltersService } from './filters.service';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  isPumpSelector = false;
  categories = new Array<FilterItem>();
  manufacturers = new Array<Manufacturer>();
  groupedDiameters: DataSource;
  diametersSet: Set<Value>;

  currentEvent: DOMTokenList;
  dropdownContent: DOMTokenList;
  currentCategory: string;
  currentDiameter: Value;
  currentManufacturers = new Array<string>();
  suggestionsList = new Array<string>();
  searchInput: any;
  searchButton: any;

  searchModeOption = 'contains';
  searchExprOption: any = 'name';
  searchTimeoutOption = 200;
  minSearchLengthOption = 0;

  showCategoriesLoadingScreen: boolean;
  showManufacturersLoadingScreen: boolean;
  showDiametersLoadingScreen: boolean;

  constructor(
    private readonly filtersStore: Store<fromPSState.FiltersState>,
    private readonly filterService: FiltersService
  ) {
    this.searchButton = {
      icon: 'assets/search-icon.svg',
      disabled: true,
      stylingMode: 'text'
    };
  }

  ngOnInit() {
    this.isPumpSelector = UserConfig.category === util.pumpCategory;
    this.filtersStore.dispatch(fromPSShellAction.initializeFilters());

    this.filtersStore
      .pipe(select(fromPSState.getCategories))
      .subscribe(data => {
        this.categories = this.filterService.translateCategories(data);
      });

    this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        if (data) {
          this.manufacturers = Query(data)
            .sortBy(nameof<Manufacturer>('name'))
            .toArray();
        }
      });

    this.filtersStore.pipe(select(fromPSState.getDiameters)).subscribe(data => {
      this.diametersSet = new Set<Value>();

      if (!data) {
        return;
      }

      data.forEach(diam => {
        const d1SortingValue = diam[util.readD1];
        const d1Value = diam[util.readD1Description];

        if (d1SortingValue && d1Value) {
          const value = {
            value: d1Value,
            sortingValue: d1SortingValue
          };
          this.diametersSet.addValue(value);
        }
      });

      this.groupedDiameters = this.groupDiameters(
        Array.from(this.diametersSet.sort())
      );
    });

    this.filtersStore
      .pipe(select(fromPSState.getCategoriesLoadingScreen))
      .subscribe(showState => {
        this.showCategoriesLoadingScreen = showState;
      });

    this.filtersStore
      .pipe(select(fromPSState.getManufacturersLoadingScreen))
      .subscribe(showState => {
        this.showManufacturersLoadingScreen = showState;
      });

    this.filtersStore
      .pipe(select(fromPSState.getDiametersLoadingScreen))
      .subscribe(showState => {
        this.showDiametersLoadingScreen = showState;
      });
  }

  /**
   * Selects category
   */
  selectCategory(event: any) {
    if (event.previousValue === undefined && event.value === null) {
      return;
    }
    if (event.value !== event.previousValue) {
      this.currentCategory = event.value;
      this.currentManufacturers = [];
      this.currentDiameter = undefined;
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
    if (event.previousValue === undefined && event.value === null) {
      return;
    }
    if (event.value !== event.previousValue) {
      this.currentManufacturers = event.value;
      this.currentDiameter = undefined;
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
    if (event.previousValue === undefined && event.value === null) {
      return;
    }
    if (
      !!event.previousValue &&
      !!event.value &&
      event.value.value === event.previousValue.value
    ) {
      return;
    }
    this.currentDiameter = event.value;
    const newDiameter = event.value
      ? event.value.sortingValue
        ? event.value.sortingValue
        : event.value.value
      : undefined;
    this.filtersStore.dispatch(
      fromPSShellAction.changeDiameter({
        newDiameter
      })
    );
  }

  /**
   * Search event
   */
  onSearch(event: any) {
    if (event.value !== event.previousValue) {
      this.searchInput = event.value;
      this.currentCategory = undefined;
      this.currentManufacturers = [];
      this.currentDiameter = undefined;
      this.filtersStore.dispatch(
        fromPSShellAction.changeTextSearch({
          newSearchedWord: event.value
        })
      );
      this.filtersStore.select(fromPSState.getSuggestions).subscribe(data => {
        this.suggestionsList = data;
      });
    }
  }

  /**
   * Input value change for dropdowns (categories and manufacturers)
   */
  inputValueChangeForDropdowns(event: any, items: any[]) {
    this.currentEvent = event.element.classList;
    this.dropdownContent = document.querySelector(
      util.dropdownContent
    ).classList;
    const startsWith = items.some(a =>
      a.name.toUpperCase().includes(event.event.target.value.toUpperCase())
    );
    if (startsWith) {
      this.removeMarginDropdown(this.currentEvent, this.dropdownContent);
    } else {
      this.addMarginDropdown(this.currentEvent, this.dropdownContent);
    }
  }

  /**
   * Inputs value change for diameters
   */
  inputValueChangeForDiameters(event: any) {
    this.currentEvent = event.element.classList;
    this.dropdownContent = document.querySelector(
      util.dropdownContent
    ).classList;
    const startsWith = Array.from(this.diametersSet).some(a =>
      a.value.includes(event.event.target.value.toUpperCase())
    );
    if (startsWith) {
      this.removeMarginDropdown(this.currentEvent, this.dropdownContent);
    } else {
      this.addMarginDropdown(this.currentEvent, this.dropdownContent);
    }
  }

  /**
   * Resets search text on close dropdowns
   */
  resetSearchTextOnCloseDropdown() {
    this.removeMarginDropdown(this.currentEvent, this.dropdownContent);
  }

  /**
   * Opens list
   */
  openList(event: any) {
    if (event.event.keyCode === util.keyCodes.Tab) {
      if (!event.component.opened) {
        event.component.open();
      }
    }
  }

  /**
   * Groups diameters
   * @param diameters from state
   */
  private groupDiameters(diameters: Array<Value>): DataSource {
    diameters.forEach(element => {
      if (element.value && element.value.toUpperCase().includes(util.dnType)) {
        element.type = util.dnType;
        element.value = util.displayDnDiameters(element.value);
      } else if (
        element.value &&
        element.value.includes(util.inchesDataBaseExtension)
      ) {
        element.type = util.inchType;
        element.value = util.displayInchesDiameters(element.value);
      } else if (element.value || element.value !== util.noPropValue) {
        element.type = util.mmType;
        element.value += util.mmExtension;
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
   * Remove all margins from dropdown
   */
  private removeMarginDropdown(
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
  private addMarginDropdown(
    currentEvent: DOMTokenList,
    dropdownContent: DOMTokenList
  ) {
    if (currentEvent) {
      currentEvent.add(util.redMarginDropdown);
      dropdownContent.add(util.redMarginDropdown, util.noTopMarginDropdown);
    }
  }
}
