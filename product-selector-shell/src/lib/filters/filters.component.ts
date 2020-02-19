/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Store, select } from '@ngrx/store';
import * as _ from 'lodash';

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
import { sortObjectsArrayByProperties } from '@contentselectorworkspacenew/shared/utils/helpers';
import { stringEmpty } from '@contentselectorworkspacenew/ps/util';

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
  diametersList: Array<Value>;

  // TODO : rename because is unclear
  currentElement: any;
  dropdownContent: any;
  currentCategory: string;
  currentDiameter: Value;
  currentManufacturers = new Array<string>();
  suggestionsList = new Array<string>();
  searchInput: string;
  searchButton: any;
  firstTimeToEdit = true;

  searchModeOption = 'contains';
  searchExprOption: any = 'name';
  searchTimeoutOption = 200;
  minSearchLengthOption = 0;

  showCategoriesLoadingScreen: boolean;
  showManufacturersLoadingScreen: boolean;
  showDiametersLoadingScreen: boolean;
  inputContains = true;

  constructor(
    private readonly filtersStore: Store<fromPSState.FiltersState>,
    private readonly productStore: Store<fromPSState.ProductsState>,
    private readonly filterService: FiltersService
  ) {
    this.searchButton = {
      icon: 'assets/search-icon.svg',
      disabled: true,
      stylingMode: 'text'
    };
  }

  ngOnInit() {
    this.isPumpSelector = UserConfig.Category === util.pumpBaseCategory;
    this.filtersStore.dispatch(fromPSShellAction.initializeFilters());
    this.subscribeCategories();
    this.subscribeManufacturers();
    this.subscribeDiameters();
    this.subscribeLoadingScreen();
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
    this.selectCurrentDiameter(event.value);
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
    event.component.open();
    this.currentElement = event.element;
    this.dropdownContent = document.querySelector(util.dropdownContent);
    this.inputContains = items.some(a =>
      a.name.toUpperCase().includes(event.event.target.value.toUpperCase())
    );
    if (this.inputContains) {
      this.removeMarginDropdown();
    } else {
      this.addMarginDropdown();
    }
  }

  /**
   * Inputs value change for diameters
   */
  inputValueChangeForDiameters(event: any) {
    event.component.open();
    this.currentElement = event.element;
    this.dropdownContent = document.querySelector(util.dropdownContent);
    this.inputContains = this.diametersList.some(a =>
      a.value.toUpperCase().includes(event.event.target.value.toUpperCase())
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
    element.text = stringEmpty;
    if (element.instance.element() === this.currentElement) {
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
      this.currentElement = event.element;
      this.dropdownContent = document.querySelector(util.dropdownContent);
      this.removeMarginDropdown();
    }
  }

  /**
   * Disable reset button
   */
  disableResetButton() {
    const areFilters =
      this.currentCategory ||
      this.currentDiameter ||
      this.searchInput ||
      (this.currentManufacturers && this.currentManufacturers.length > 0);
    return !areFilters;
  }

  /**
   * Select current diameter
   */
  private selectCurrentDiameter(diameter: Value) {
    const newDiameter: string =
      diameter && diameter.value ? diameter.value : undefined;

    this.currentDiameter = diameter;
    this.filtersStore.dispatch(
      fromPSShellAction.changeDiameter({
        newDiameter
      })
    );
  }

  /**
   * Preselect diameter
   */
  private preselectDiameter() {
    if (
      this.diametersList &&
      this.diametersList.length > 0 &&
      this.firstTimeToEdit
    ) {
      this.productStore
        .pipe(select(fromPSState.getEditProduct))
        .subscribe(product => {
          if (product) {
            const diameter = this.diametersList.find(
              diameterElement =>
                diameterElement.value === product.diameter1Description
            );
            this.selectCurrentDiameter(diameter);
          }

          this.firstTimeToEdit = false;
        });
    }
  }

  /**
   * Subscribe to categories selector
   */
  private subscribeCategories() {
    this.filtersStore
      .pipe(select(fromPSState.getCategories))
      .subscribe(data => {
        this.categories = this.filterService.translateCategories(data);
      });
  }

  /**
   * Subscribe to manufacturers selector
   */
  private subscribeManufacturers() {
    this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(result => {
        if (!result || result.length < 1) {
          return;
        }

        const data = _.cloneDeep(result);

        this.manufacturers = sortObjectsArrayByProperties(
          data,
          nameof<Manufacturer>('name')
        );
      });
  }

  /**
   * Subscribe to diameters selector
   */
  private subscribeDiameters() {
    this.filtersStore
      .pipe(select(fromPSState.getDiameters))
      .subscribe(result => {
        if (!result || result.length < 1) {
          return;
        }

        const data = _.cloneDeep(result);

        this.diametersList = sortObjectsArrayByProperties(
          data,
          nameof<Value>('sortingValue')
        );
        this.groupedDiameters = this.groupDiameters(this.diametersList);
        this.preselectDiameter();
      });
  }

  /**
   * Set booleans for loading screen based onsState
   */
  private subscribeLoadingScreen() {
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
   * Groups diameters
   * @param diameters from state
   */
  private groupDiameters(diameters: Array<Value>): DataSource {
    if (diameters && diameters.length > 0) {
      diameters.forEach(element => {
        if (
          element.displayValue &&
          element.displayValue.toUpperCase().includes(util.dnUnit)
        ) {
          element.unit = util.dnUnit;
          element.displayValue = util.displayDnDiameters(element.displayValue);
        } else if (
          element.displayValue &&
          element.displayValue.includes(util.inchesDataBaseExtension)
        ) {
          element.unit = util.inchUnit;
          element.displayValue = util.displayInchesDiameters(
            element.displayValue
          );
        } else if (
          element.displayValue &&
          element.displayValue !== util.noPropValue
        ) {
          element.unit = util.mmUnit;
          element.displayValue += util.mmExtension;
        }
      });
    }

    return new DataSource({
      store: new ArrayStore({
        data: diameters,
        key: 'value'
      }),
      group: [{ getter: 'unit', desc: true }]
    });
  }

  /**
   * Remove all margins from dropdown
   */
  private removeMarginDropdown() {
    if (this.currentElement) {
      this.dropdownContent.classList.remove(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
    }
  }

  /**
   * Add margins to dropdown
   */
  private addMarginDropdown() {
    if (this.currentElement) {
      this.dropdownContent.classList.add(
        util.redMarginDropdown,
        util.noTopMarginDropdown
      );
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
      this.currentElement === event.instance.element() &&
      !this.inputContains
    );
  }

  /**
   * Resets filters
   */
  public resetFilters() {
    this.currentCategory = null;
    this.currentDiameter = null;
    this.currentManufacturers = [];
    this.searchInput = null;
    this.filtersStore.dispatch(fromPSShellAction.resetFilters());
  }
}
