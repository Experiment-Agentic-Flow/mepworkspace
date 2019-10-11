/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';

import {
  Manufacturer,
  FilterItem,
  Value
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import { readD1Description, readD1 } from 'libs/ps/util/src/lib/util-data';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import '@contentselectorworkspacenew/shared/set-extend';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  constructor(private readonly filtersStore: Store<fromPSState.FiltersState>) {}

  categories = new Array<FilterItem>();
  manufacturers = new Array<Manufacturer>();
  diameters = new Array<Value>();

  currentCategory: FilterItem;
  currentManufacturers = new Array<string>();
  currentDiameter = -1;

  searchModeOption = 'contains';
  searchExprOption: any = 'name';
  searchTimeoutOption = 200;
  minSearchLengthOption = 0;
  fromUngroupedData: DataSource;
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

      data.forEach(diam => {
        const d1SortingValue = diam[readD1];
        const d1Value = diam[readD1Description];

        //if (d1SortingValue && d1Value) {
        const value = {
          value: d1Value,
          sortingValue: d1SortingValue
        };
        console.log(value);
        diametersSet.addValue(value);
        //}
      });

      this.diameters = Array.from(diametersSet);
      console.log(this.diameters);
      this.groupDiams(this.diameters);

      this.fromUngroupedData = new DataSource({
        store: new ArrayStore({
          data: this.diameters,
          key: 'value'
        }),
        group: 'type'
      });
    });
  }
  groupDiams(diameters: Array<Value>) {
    diameters.forEach(element => {
      if (element.value && element.value.toUpperCase().includes('DN')) {
        element.type = 'DN';
      } else if (element.value && element.value.includes("''")) {
        element.type = 'Inches';
      } else {
        element.type = 'Milimeters';
      }
    });
    console.log(diameters);
    diameters.sort((a, b) =>
      a.sortingValue < b.sortingValue
        ? -1
        : a.sortingValue > b.sortingValue
        ? 1
        : 0
    );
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
}
