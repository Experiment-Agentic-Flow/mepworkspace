/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, OnDestroy } from '@angular/core';

import {
  DataAccessMsdsService,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as util from 'libs/ps/util/src/lib/util-data';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit, OnDestroy {
  diametersSubscription: Subscription;
  constructor(private readonly filtersStore: Store<fromPSState.FiltersState>) {}
  categories = new Array<string>();
  manufacturers = new Array<Manufacturer>();
  diameters = new Array<number>();
  manufacturersSubscription: Subscription;
  categoriesSubscription: Subscription;

  currentCategory: string;
  currentCategoryEvent: any;

  ngOnInit() {
    this.filtersStore.dispatch(fromPSShellAction.initiliazeFilters());

    this.categoriesSubscription = this.filtersStore
      .pipe(select(fromPSState.getCategories))
      .subscribe(data => {
        this.categories = data;
      });

    this.manufacturersSubscription = this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        this.manufacturers = data;
      });

    this.diametersSubscription = this.filtersStore
      .pipe(select(fromPSState.getDiameters))
      .subscribe(data => {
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

  ngOnDestroy(): void {
    if (this.manufacturersSubscription) {
      this.manufacturersSubscription.unsubscribe();
    }
    if (this.categoriesSubscription) {
      this.manufacturersSubscription.unsubscribe();
    }
    if (this.diametersSubscription) {
      this.diametersSubscription.unsubscribe();
    }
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
      (this.currentCategory && this.currentCategory !== event.itemData)
    ) {
      this.currentCategory = event.itemData;
      this.filtersStore.dispatch(
        fromPSShellAction.changeCategory({
          newCategory: event.itemData
        })
      );
    }
  }
}
