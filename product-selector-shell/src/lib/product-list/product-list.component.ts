/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  DataAccessMsdsService,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as util from '@contentselectorworkspacenew/ps/util';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import { Subscription } from 'rxjs';
import CustomStore from 'devextreme/data/custom_store';

import { pumpCategory, Product } from '@contentselectorworkspacenew/ps/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { ProductListHelper } from './product-list-helper';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit, OnDestroy {
  constructor(
    private readonly filtersStore: Store<fromPSState.FiltersState>,
    private readonly productsStore: Store<fromPSState.ProductsState>,
    private readonly dataService: DataAccessMsdsService
  ) { }

  categories = new Array<string>();
  manufacturersList = new Array<Manufacturer>();

  customStore;

  manufacturersSubscription: Subscription;

  productsSubscription: Subscription;

  isPumpSelector = false;
  selectedRowItem: any;

  selectedCategory: string[];
  selectedManufacturers: string[];
  selectedDiameter: number;
  searchedWord: string;

  ngOnInit() {
    this.isPumpSelector = UserConfig.category === pumpCategory;
    this.manufacturersSubscription = this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        this.manufacturersList = data;
        if (data && data.length > 0) {
          this.getEntities();
        }
      });
  }

  ngOnDestroy(): void {
    if (this.manufacturersSubscription) {
      this.manufacturersSubscription.unsubscribe();
    }
    if (this.productsSubscription) {
      this.productsSubscription.unsubscribe();
    }
  }
  /**
   *  Select item on row click
   */
  selectItem(event: any) {
    if (this.selectedRowItem && event.rowElement === this.selectedRowItem) {
      this.selectedRowItem.classList.remove(util.selectedItemCss);
      this.selectedRowItem = undefined;
    } else {
      if (this.selectedRowItem) {
        this.selectedRowItem.classList.remove(util.selectedItemCss);
      }
      this.selectedRowItem = event.rowElement;
      this.selectedRowItem.classList.add(util.selectedItemCss);
    }
    this.productsStore.dispatch(
      fromPSShellAction.selectProduct({
        selectedProduct: this.selectedRowItem ? event.data : null
      })
    );
  }

  /**
   * Gets entities
   */
  private getEntities() {
    this.filtersStore.pipe(select(fromPSState.getFilters)).subscribe(store => {
      this.setCustomStore(
        this.dataService,
        store.selectedCategory ? [store.selectedCategory] : store.categories,
        store.selectedManufacturers,
        store.selectedDiameter,
        store.searchedWord,
        this.manufacturersList,
        true
      );
    });
  }
  /**
   * Set custom store
   */
  private setCustomStore(
    dataService: DataAccessMsdsService,
    selectedCategory: string[],
    selectedManufacturers: string[],
    selectedDiameter: number,
    searchedWord: string,
    manufacturersList: Manufacturer[],
    resetPage: boolean = false
  ) {
    this.customStore = new CustomStore({
      load() {
        return dataService
          .getProductListWithPagination(
            selectedCategory,
            selectedManufacturers,
            selectedDiameter,
            searchedWord,
            resetPage
          )
          .toPromise()
          .then(productsQueryResults => {
            resetPage = false;
            let entities = new Array<Product>();
            const data = productsQueryResults.data;
            if (!data && data.length < 0) {
              return entities;
            }
            entities = ProductListHelper.parseEntities(
              data,
              manufacturersList,
              dataService
            );

            return entities;
          });
      }
    });
  }
}
