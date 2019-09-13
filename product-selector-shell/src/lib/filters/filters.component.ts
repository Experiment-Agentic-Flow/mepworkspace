/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, OnDestroy } from '@angular/core';

import {
  Manufacturer,
  FilterItem
} from '@contentselectorworkspacenew/shared/data-access-msds';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import { Subscription } from 'rxjs';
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
  currentManufacturers: Array<string>;
  currentDiameter: number;

  searchModeOption = 'contains';
  searchExprOption: any = 'name';
  searchTimeoutOption = 200;
  minSearchLengthOption = 0;

  ngOnInit() {
    this.filtersStore.dispatch(fromPSShellAction.initiliazeFilters());

    this.categories = this.getCategories();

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
      this.diameters = Array.from(diametersSet).sort();
    });
  }

  /**
   * Gets categories
   */
  getCategories(): Array<FilterItem> {
    const categories = new Array<FilterItem>();

    this.filtersStore
      .pipe(select(fromPSState.getCategories))
      .subscribe(data => {
        data.forEach(key => {
          const category: FilterItem = {
            id: key,
            name: key
          };
          categories.push(category);
        });
      });

    // translate the categories
    categories.forEach(category => {
      this.translateService
        .get(category.name)
        .subscribe((res: string) => (category.name = res));
    });

    // sort the categories
    if (categories.length > 1) {
      categories.sort((x, y) => {
        return x.name.toLocaleUpperCase() > y.name.toLocaleUpperCase()
          ? 1
          : x.name.toLocaleUpperCase() < y.name.toLocaleUpperCase()
          ? -1
          : 0;
      });
    }
    return categories;
  }

  /**
   * Selects category
   */
  selectCategory(event: any) {
    if (!event.itemData) {
      return;
    }

    if (
      !this.currentCategory ||
      (this.currentCategory && this.currentCategory.id !== event.itemData.id)
    ) {
      this.currentCategory = event.itemData;
      this.filtersStore.dispatch(
        fromPSShellAction.changeCategory({
          newCategory: event.itemData.id
        })
      );
    }
  }

  /**
   * Selects manufacturers
   */
  selectManufacturers(event: any) {
    if (!event.itemData) {
      return;
    }
    console.log(event.itemData);

    // event.itemData.forEach(element => {
    //   this.currentManufacturers.push(element.id);
    // });

    // this.filtersStore.dispatch(
    //   fromPSShellAction.changeManufacturers({
    //     newManufacturers: this.currentManufacturers
    //   })
    // );
  }

  /**
   * Selects diameter
   */
  selectDiameter(event: any) {
    if (!event.itemData) {
      return;
    }
    console.log(event.itemData);
    if (
      !this.currentDiameter ||
      (this.currentDiameter && this.currentDiameter !== event.itemData)
    ) {
      this.currentDiameter = event.itemData;
      this.filtersStore.dispatch(
        fromPSShellAction.changeDiameter({
          newDiameter: event.itemData
        })
      );
    }
  }
}
