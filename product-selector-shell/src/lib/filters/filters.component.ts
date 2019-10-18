/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { Store, select } from '@ngrx/store';

import {
  Manufacturer,
  FilterItem,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';

import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';

import '@contentselectorworkspacenew/shared/set-extend';
import { readD1, readD1Description } from 'libs/ps/util/src/lib/util-data';
import { FiltersService } from './filters.service';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  constructor(
    private readonly filtersStore: Store<fromPSState.FiltersState>,
    private readonly filterService: FiltersService
  ) {}

  categories = new Array<FilterItem>();
  manufacturers = new Array<Manufacturer>();
  groupedDiameters: DataSource;

  currentCategory: FilterItem;
  currentManufacturers = new Array<string>();
  currentDiameter = -1;

  searchModeOption = 'contains';
  searchExprOption: any = 'name';
  searchTimeoutOption = 200;
  minSearchLengthOption = 0;

  ngOnInit() {
    this.filtersStore.dispatch(fromPSShellAction.initiliazeFilters());

    this.filtersStore
      .pipe(select(fromPSState.getCategories))
      .subscribe(data => {
        this.categories = this.filterService.translateCategories(data);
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
      } else if (element.value && element.value.includes('\'\'')) {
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
}
