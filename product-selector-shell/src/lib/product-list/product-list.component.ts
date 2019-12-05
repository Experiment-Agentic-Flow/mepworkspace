/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChild } from '@angular/core';
import {
  DataAccessMsdsService,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as util from '@contentselectorworkspacenew/ps/util';
import { Store, select, props } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import CustomStore from 'devextreme/data/custom_store';

import { pumpCategory, Product } from '@contentselectorworkspacenew/ps/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { ProductListHelper } from './product-list-helper';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  constructor(
    private readonly filtersStore: Store<fromPSState.FiltersState>,
    private readonly productsStore: Store<fromPSState.ProductsState>,
    private readonly dataService: DataAccessMsdsService
  ) {}
  @ViewChild(DxDataGridComponent, { static: false })
  dataGrid: DxDataGridComponent;

  categories = new Array<string>();
  manufacturersList = new Array<Manufacturer>();

  customStore;

  isPumpSelector = false;
  selectedRowItem: any;

  selectedCategory: string[];
  selectedManufacturers: string[];
  selectedDiameter: number;
  searchedWord: string;

  showLoadingScreen: boolean;

  ngOnInit() {
    this.isPumpSelector = UserConfig.category === pumpCategory;
    this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        this.manufacturersList = data;
        if (data && data.length > 0) {
          this.getEntities();
        }
      });

    this.filtersStore
      .pipe(select(fromPSState.getProductListLoadingScreen))
      .subscribe(showState => {
        this.showLoadingScreen = showState;
      });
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
      this.productsStore.dispatch(
        fromPSShellAction.showHideProductListLoadingScreen({
          showProductListLoading: true
        })
      );
      this.setCustomStore(
        this.dataService,
        store.selectedCategory ? [store.selectedCategory] : store.categories,
        store.selectedManufacturers,
        store.selectedDiameter,
        store.searchedWord,
        this.manufacturersList,
        true
      );
      if (this.dataGrid && this.dataGrid.instance) {
        this.dataGrid.instance.getScrollable().scrollTo(0);
      }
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
    resetPage: boolean = false,
    store = this.productsStore
  ) {
    this.showLoadingScreen = true;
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
            if (
              productsQueryResults &&
              productsQueryResults.data &&
              productsQueryResults.data.length > 0
            ) {
              entities = ProductListHelper.parseEntities(
                productsQueryResults.data,
                manufacturersList,
                dataService
              );
            }
            store.dispatch(
              fromPSShellAction.loadProductsSuccess({
                lastLoadedProducts: entities
              })
            );
            store.dispatch(
              fromPSShellAction.showHideProductListLoadingScreen({
                showProductListLoading: false
              })
            );
            return entities;
          })
          .catch(error => {
            if (!(error instanceof HttpErrorResponse)) {
              error = { message: error.message, stack: error.stack };
            }
            store.dispatch(fromPSShellAction.displayError({ newError: error }));
          });
      }
    });
  }
}
