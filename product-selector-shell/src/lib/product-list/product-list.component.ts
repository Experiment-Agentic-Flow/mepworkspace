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

import {
  pumpBaseCategory,
  Product
} from '@contentselectorworkspacenew/ps/util';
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
  readonly availableElementsDisplayedNumber = 7;
  categories = new Array<string>();
  manufacturersList = new Array<Manufacturer>();

  customStore: CustomStore;
  isPumpSelector = false;
  selectedRowItem: any;

  selectedCategory: string[];
  selectedManufacturers: string[];
  selectedDiameter: number;
  searchedWord: string;

  showLoadingScreen = false;
  properties: {
    propertyName: string;
    productProperty: string;
  }[];

  private validationLoadData: {
    firstTimeEdit: boolean;
    isNextPage: boolean;
  } = {
    firstTimeEdit: true,
    isNextPage: false
  };
  private editProduct: Product;
  private middleAditionalIndex: number;

  ngOnInit() {
    this.isPumpSelector = UserConfig.Category === pumpBaseCategory;

    this.middleAditionalIndex = Math.floor(
      this.availableElementsDisplayedNumber / 2
    );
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
    this.setEditProduct();
    this.setShowLoadingScreen();
  }

  setEditProduct() {
    this.productsStore
      .pipe(select(fromPSState.getEditProduct))
      .subscribe(product => {
        // This will be romved when the selected product will be at correct position
        this.editProduct = product;
        this.setManufacturersList();
      });
  }

  setManufacturersList() {
    this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        this.manufacturersList = data;
        if (this.manufacturersList && this.manufacturersList.length > 0) {
          this.getEntities();
        }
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
   * Preselect element in UI for Edit Mode
   * @param event:any
   */
  preselectElementInEditMode(event: any) {
    if (
      !this.editProduct ||
      !this.validationLoadData.firstTimeEdit ||
      !event ||
      !event.component
    ) {
      return;
    }

    // get edit element from data grid
    const editProductIndex = event.component.getRowIndexByKey(
      this.editProduct.id
    );
    const preselectedRow = event.component.getRowElement(editProductIndex);
    let preselectRowData = null;

    const items = event.component.getDataSource().items();

    if (items.length > editProductIndex) {
      preselectRowData = items[editProductIndex];
    }

    if (!preselectedRow || !preselectedRow[0]) {
      return;
    }

    // add selectedItemCss class for preselect row
    this.selectedRowItem = preselectedRow[0];
    this.selectedRowItem.classList.add(util.selectedItemCss);

    this.validationLoadData.firstTimeEdit = false;

    // dispacth the selected element
    this.dispatchSelectedElement(preselectRowData);

    if (editProductIndex <= this.middleAditionalIndex) {
      return;
    }

    // TODO: We need to remove setTimeout
    // the visual scroll is affected by visibility property from dx-data-grid
    setTimeout(() => {
      const preselectedRowToScroll = event.component.getRowElement(
        editProductIndex + this.middleAditionalIndex
      );
      if (preselectedRowToScroll) {
        event.component.getScrollable().scrollToElement(preselectedRowToScroll);
      } else {
        const lastIndex = event.component.getDataSource().items().length - 1;
        const lastRow = event.component.getRowElement(lastIndex);
        if (lastRow) {
          event.component.getScrollable().scrollToElement(lastRow);
        } else {
          event.component.getScrollable().scrollToElement(preselectedRow);
        }
      }
    }, 10);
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
        !this.validationLoadData.firstTimeEdit ||
        !this.editProduct ||
        (this.validationLoadData.firstTimeEdit &&
          this.editProduct &&
          store.selectedDiameter !== undefined);

      if (enableToLoadProducts) {
        this.validationLoadData.isNextPage = true;
        this.setCustomStore(
          this.dataService,
          store.selectedCategory ? [store.selectedCategory] : store.categories,
          store.selectedManufacturers,
          store.selectedDiameter,
          store.searchedWord,
          this.manufacturersList,
          this.editProduct,
          this.validationLoadData,
          this.getParsedProducts,
          this.middleAditionalIndex,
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
    selectedDiameter: string,
    searchedWord: string,
    manufacturersList: Manufacturer[],
    editProd: Product,
    validationLoadData: any,
    getParsedProducts: any,
    midlleIndex: number,
    resetPage: boolean = false,
    store = this.productsStore
  ) {
    this.customStore = new CustomStore({
      key: 'id',
      async load() {
        let entities = new Array<Product>();
        let shouldLoadPage = true;

        if (editProd && validationLoadData.firstTimeEdit) {
          let index = -1;
          while (index < 0 && validationLoadData.isNextPage) {
            const result = await getParsedProducts(
              dataService,
              selectedCategory,
              selectedManufacturers,
              selectedDiameter,
              searchedWord,
              manufacturersList,
              resetPage
            );

            if (result && result.entitiesResulted.length > 0) {
              index = result.entitiesResulted.findIndex(
                (entity: util.Product) => {
                  return entity.id === editProd.id;
                }
              );
            }
            entities = entities.concat(result.entitiesResulted);
            validationLoadData.isNextPage = !!result.isNextPage;

            shouldLoadPage =
              index >= result.entitiesResulted.length - midlleIndex;
            resetPage = false;
          }
        }

        // if the next page exists and in case of edit in some situation we need to load one more page
        if (validationLoadData.isNextPage && shouldLoadPage) {
          const result = await getParsedProducts(
            dataService,
            selectedCategory,
            selectedManufacturers,
            selectedDiameter,
            searchedWord,
            manufacturersList,
            resetPage
          );

          entities = entities.concat(result.entitiesResulted);
          validationLoadData.isNextPage = result.isNextPage;
          resetPage = false;
        }
        store.dispatch(
          fromPSShellAction.loadProductsSuccess({
            lastLoadedProducts: entities
          })
        );
        return entities;
      }
    });
  }

  /**
   * Get parsed products
   * @param dataService :DataAccessMsdsService[]
   * @param selectedCategory: string[]
   * @param selectedManufacturers: string[]
   * @param selectedDiameter: number
   * @param searchedWord: string
   * @param manufacturersList: Manufacturer[]
   * @param resetPage: boolean
   * @returns  Promise<{ entitiesResulted: Array<util.Product>; isNextPage: boolean }>
   */
  private async getParsedProducts(
    dataService: DataAccessMsdsService,
    selectedCategory: string[],
    selectedManufacturers: string[],
    selectedDiameter: string,
    searchedWord: string,
    manufacturersList: Manufacturer[],
    resetPage: boolean
  ): Promise<{ entitiesResulted: Array<util.Product>; isNextPage: boolean }> {
    let isNextPage = false;
    const result = await dataService
      .getProductListWithPagination(
        selectedCategory,
        selectedManufacturers,
        selectedDiameter,
        searchedWord,
        resetPage
      )
      .toPromise();

    let entitiesResulted = new Array<util.Product>();
    if (result && result.data && result.data.length > 0) {
      entitiesResulted = ProductHelper.parseEntities(
        result.data,
        manufacturersList,
        dataService
      );

      isNextPage = !!result.pageToken;
    }
    return { entitiesResulted, isNextPage };
  }
}
