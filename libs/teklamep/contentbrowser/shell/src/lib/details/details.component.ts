/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, ViewChild } from '@angular/core';
import { DataAccessMsdsService, Manufacturer } from '@hcworkspace/teklamep/shared/data-access-msds';
import * as util from '@hcworkspace/teklamep/productselector/util';
import { Store, select } from '@ngrx/store';
import CustomStore from 'devextreme/data/custom_store';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { nameof } from '@hcworkspace/teklamep/shared/utils/nameof';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { ErrorHandlerService } from '@hcworkspace/teklamep/shared/error';

@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {

  constructor() {}
  @ViewChild('gridContainer') dataGrid: DxDataGridComponent;
  readonly availableElementsDisplayedNumber = 7;
  categories = new Array<string>();
  manufacturersList = new Array<Manufacturer>();
  indexCounter = 1;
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
  private editProduct: util.Product;
  private middleAditionalIndex: number;

  ngOnInit(): void {
    const halfDivider = 2;
    this.middleAditionalIndex = Math.floor(this.availableElementsDisplayedNumber / halfDivider);
    // Variable to determine which product properties are displayed for which product. Order in array determines appearance order.
    this.properties = [
      {
        propertyName: 'type',
        productProperty: nameof<util.Product>('type')
      },
      {
        propertyName: 'manufacturer',
        productProperty: nameof<util.Product>('manufacturerName')
      },
      {
        propertyName: 'specification',
        productProperty: nameof<util.Product>('specification')
      },
      {
        propertyName: 'articleNumber',
        productProperty: nameof<util.Product>('articleNumber')
      }
    ];
    //this.setEditProduct();
    //this.setShowLoadingScreen();
  }

  
  /**
   * Set custom store
   */
   private setCustomStore(
    dataService: DataAccessMsdsService,
    handlerService: ErrorHandlerService,
    selectedCategory: string[],
    selectedManufacturers: string[],
    selectedDiameter: string,
    searchedWord: string,
    manufacturersList: Manufacturer[],
    editProd: util.Product,
    validationLoadData: any,
    getParsedProducts: any,
    midlleIndex: number,
    resetPage = false,
    store = this.productsStore
  ) {
    this.customStore = new CustomStore({
      key: 'id',
      async load() {
        let entities = new Array<util.Product>();
        let shouldLoadPage = true;

        if (editProd && validationLoadData.firstTimeEdit) {
          let index = -1;
          while (index < 0 && validationLoadData.isNextPage) {
            const result = await getParsedProducts(
              dataService,
              handlerService,
              selectedCategory,
              selectedManufacturers,
              selectedDiameter,
              searchedWord,
              manufacturersList,
              resetPage
            );

            if (result && result.entitiesResulted.length > 0) {
              index = result.entitiesResulted.findIndex((entity: util.Product) => {
                return entity.id === editProd.id;
              });
            }

            entities = entities.concat(result.entitiesResulted);
            validationLoadData.isNextPage = !!result.isNextPage;

            shouldLoadPage = index >= result.entitiesResulted.length - midlleIndex;
            resetPage = false;
          }
        }

        // if the next page exists and in case of edit in some situation we need to load one more page
        if (validationLoadData.isNextPage && shouldLoadPage) {
          const result = await getParsedProducts(
            dataService,
            handlerService,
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
   * @param handlerService: ErrorHandlerService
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
    handlerService: ErrorHandlerService,
    selectedCategory: string[],
    selectedManufacturers: string[],
    selectedDiameter: string,
    searchedWord: string,
    manufacturersList: Manufacturer[],
    resetPage: boolean
  ): Promise<{ entitiesResulted: Array<util.Product>; isNextPage: boolean }> {
    let isNextPage = false;
    const result = await dataService
      .getProductListWithPagination(selectedCategory, selectedManufacturers, selectedDiameter, searchedWord, resetPage)
      .toPromise();

    let entitiesResulted = new Array<util.Product>();
    if (result && result.data && result.data.length > 0) {
      entitiesResulted = ProductHelper.parseEntities(result.data, manufacturersList, dataService);
      isNextPage = !!result.pageToken;

      // close warning
      handlerService.toggleWarning(errorUtil.noDataWarning, true);
    } else {
      // show warning
      handlerService.toggleWarning(errorUtil.noDataWarning);
    }
    return { entitiesResulted, isNextPage };
  }
}
