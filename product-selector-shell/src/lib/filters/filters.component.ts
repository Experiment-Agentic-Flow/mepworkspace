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
  currentDiameter: Value = undefined;
  currentManufacturers = new Array<string>();
  suggestionsList = new Array<string>();
  searchInput: any;
  searchButton: any;
  setEditDiameterFirstTime = false;

  searchModeOption = 'contains';
  searchExprOption: any = 'name';
  searchTimeoutOption = 200;
  minSearchLengthOption = 0;

  showCategoriesLoadingScreen: boolean;
  showManufacturersLoadingScreen: boolean;
  showDiametersLoadingScreen: boolean;
  inputStartsWith = true;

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
    this.isPumpSelector = UserConfig.category === util.pumpCategory;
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
    this.inputStartsWith = items.some(a =>
      a.name.toUpperCase().includes(event.event.target.value.toUpperCase())
    );
    if (this.inputStartsWith) {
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
    this.inputStartsWith = this.diametersList.some(a =>
      a.value.includes(event.event.target.value.toUpperCase())
    );
    if (this.inputStartsWith) {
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
      this.inputStartsWith = true;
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

  // TODO : Refactor this beacuse .value has any type and newDiameter has number type
  /**
   * Select current diameter
   */
  private selectCurrentDiameter(diameter: Value) {
    const newDiameter = diameter
      ? diameter.sortingValue
        ? diameter.sortingValue
        : diameter.value
      : undefined;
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
      this.manufacturers &&
      this.manufacturers.length > 0 &&
      this.diametersList &&
      this.diametersList.length > 0 &&
      !this.setEditDiameterFirstTime
    ) {
      this.productStore
        .pipe(select(fromPSState.getEditProduct))
        .subscribe(editProduct => {
          if (editProduct) {
            const diameter = this.diametersList.find(
              diameterElement =>
                diameterElement.value === editProduct.diameter1DisplayingValue
            );
            this.selectCurrentDiameter(diameter);
          }
          this.setEditDiameterFirstTime = true;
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

        if (!this.setEditDiameterFirstTime) {
          this.productStore.dispatch(
            fromPSShellAction.setTrimbleIdEditMode({
              trimbleId: UserConfig.trimbleIdEditMode
            })
          );
        }

        const data = _.cloneDeep(result);

        this.manufacturers = sortObjectsArrayByProperties(
          data,
          nameof<Manufacturer>('name')
        );

        this.preselectDiameter();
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

  // TODO: see if is tested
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
      } else if (element.value && element.value !== util.noPropValue) {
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

  public displayRedBorder(event: any): boolean {
    // there are cases where the expression cannot be evaluated and returns undefined, so we make an additional check
    const shouldDisplay =
      event &&
      event.instance &&
      event.opened &&
      this.currentElement === event.instance.element() &&
      !this.inputStartsWith;
    return shouldDisplay ? shouldDisplay : false;
  }
}
