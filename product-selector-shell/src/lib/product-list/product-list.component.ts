/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChild } from '@angular/core';
import {
  DataAccessMsdsService,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as util from '@contentselectorworkspacenew/ps/util';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import CustomStore from 'devextreme/data/custom_store';

import { pumpCategory, Product } from '@contentselectorworkspacenew/ps/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { ProductHelper } from './product-helper';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { nameof } from '@contentselectorworkspacenew/shared/utils/nameof';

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
  @ViewChild('gridContainer', { static: false }) dataGrid: DxDataGridComponent;
  readonly valveLoadingElementNumber = 7;
  readonly pumpLoadingElementNumber = 8;
  categories = new Array<string>();
  manufacturersList = new Array<Manufacturer>();

  customStore: CustomStore;
  isPumpSelector = false;
  selectedRowItem: any;

  selectedCategory: string[];
  selectedManufacturers: string[];
  selectedDiameter: number;
  searchedWord: string;
  editProduct: Product;

  showLoadingScreen = false;
  firstTimeEdit = true;

  properties: {
    propertyName: string;
    productProperty: string;
  }[];

  ngOnInit() {
    this.isPumpSelector = UserConfig.category === pumpCategory;
    // Variable to determine which product properties are displayed for which product. Order in array determines appearance order.
    this.properties = [
      {
        propertyName: 'type',
        productProperty: nameof<Product>('type')
      },
      {
        propertyName: 'manufacturer',
        productProperty: nameof<Product>('manufacturerName')
      },
      {
        propertyName: 'specification',
        productProperty: nameof<Product>('specification')
      },
      {
        propertyName: 'articleNumber',
        productProperty: nameof<Product>('articleNumber')
      }
    ];

    this.setManufacturersList();
    this.setShowLoadingScreen();
  }

  setEditProduct() {
    this.productsStore
      .pipe(select(fromPSState.getEditProduct))
      .subscribe(product => {
        // This will be romved when the selected product will be at correct position
        if (product) {
          this.editProduct = {
            ...product,
            manufacturerName: ProductHelper.getManufacturerNameById(
              this.manufacturersList,
              product.manufacturerId
            )
          };
        }

        if (this.manufacturersList && this.manufacturersList.length > 0) {
          this.getEntities();
        }
      });
  }

  setManufacturersList() {
    this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        this.manufacturersList = data;
        this.setEditProduct();
      });
  }

  setShowLoadingScreen() {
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
    const selectedItem = this.selectedRowItem ? event.data : null;
    this.dispatchSelectedElement(selectedItem);
  }

  /**
   * Preselect first Element in Edit Mode
   */
  preselectFirstElementInEditMode() {
    if (
      this.editProduct &&
      this.firstTimeEdit &&
      this.dataGrid &&
      this.dataGrid.instance
    ) {
      const indx = this.dataGrid.instance.getRowIndexByKey(this.editProduct.id);
      if (indx >= 0) {
        const scrollable = this.dataGrid.instance.getScrollable();
        scrollable.scrollTo(scrollable.scrollHeight());
        this.dataGrid.instance.navigateToRow(this.editProduct.id);
        this.selectedRowItem = this.dataGrid.instance.getRowElement(indx)[0];
        this.dispatchSelectedElement(this.editProduct);
        this.selectedRowItem.classList.add(util.selectedItemCss);
        this.firstTimeEdit = false;
      } else {
        const scrollable = this.dataGrid.instance.getScrollable();
        scrollable.scrollTo(scrollable.scrollHeight());
      }
    }
  }

  /**
   * Dispatch selected element
   */
  private dispatchSelectedElement(selectElement: util.Product) {
    this.productsStore.dispatch(
      fromPSShellAction.selectProduct({
        selectedProduct: selectElement
      })
    );
  }

  /**
   * Gets entities
   */
  private getEntities() {
    this.filtersStore.pipe(select(fromPSState.getFilters)).subscribe(store => {
      const enableToLoadProducts =
        !UserConfig.trimbleIdEditMode ||
        !this.firstTimeEdit ||
        !this.editProduct ||
        (this.firstTimeEdit &&
          this.editProduct &&
          store.selectedDiameter !== undefined);

      if (enableToLoadProducts) {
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
    this.customStore = new CustomStore({
      key: 'id',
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
              // This will be romved when the selected product will be at correct position
              entities = ProductHelper.parseEntities(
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
            return entities;
          })
          .catch(error => {
            store.dispatch(fromPSShellAction.displayError({ newError: error }));
          });
      }
    });
  }
}
