/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';

import {
  Manufacturer,
  FilterItem
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  constructor(
    private readonly filtersStore: Store<fromPSState.FiltersState>,
    private readonly translateService: TranslateService
  ) {}

  categories = new Array<FilterItem>();
  manufacturers = new Array<Manufacturer>();
  diameters = new Array<number>();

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
        this.categories = data;
      });

    this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        this.manufacturers = data;
      });

    this.filtersStore.pipe(select(fromPSState.getDiameters)).subscribe(data => {
      const diametersSet = new Set<number>();
      data.forEach(diam => {
        const d1 = diam['attributeSets.catalogArticle.data.Diameter1'];
        if (d1) {
          diametersSet.add(d1);
        }
      });
      this.diameters = Array.from(diametersSet).sort((a, b) => {
        if (a < b) { return -1; }
        if (a > b) { return 1; }
        return 0;
      });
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
}
