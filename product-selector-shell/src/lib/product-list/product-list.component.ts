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
import { Subscription, Subject, Observable } from 'rxjs';
import CustomStore from 'devextreme/data/custom_store';

import { pumpCategory, Product } from '@contentselectorworkspacenew/ps/util';
import { UserConfig } from '@contentselectorworkspacenew/shared/utils/user-config';
import { HttpClient } from '@angular/common/http';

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
  ) {}

  private readonly stringEmpty = '';
  private readonly noPropValue = '-';

  categories = new Array<string>();
  manufacturersList = new Array<Manufacturer>();

  customStore;
  dataSource: any = {};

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

  /**
   * Gets entities
   */
  getEntities() {
    this.productsStore.dispatch(fromPSShellAction.initializeProducts());
    this.filtersStore
      .pipe(select(fromPSState.getFiltersState))
      .subscribe(store => {
        this.setCustomStore(
          this.dataService,
          store.selectedCategory ? [store.selectedCategory] : store.categories,
          store.selectedManufacturers,
          store.selectedDiameter,
          store.searchedWord,
          this.manufacturersList
        );
      });
  }

  setCustomStore(
    dataService: DataAccessMsdsService,
    selectedCategory: string[],
    selectedManufacturers: string[],
    selectedDiameter: number,
    searchedWord: string,
    manufacturersList: Manufacturer[]
  ) {
    this.customStore = new CustomStore({
      load() {
        return dataService
          .getProductListWithPagination(
            selectedCategory,
            selectedManufacturers,
            selectedDiameter,
            searchedWord
          )
          .toPromise()
          .then(productsQueryResults => {
            const entities = new Array<Product>();
            let data;
            data = productsQueryResults.data;
            if (!data && data.length < 0) {
              return;
            }
            data.forEach((element: any) => {
              const imageUrl = dataService.getJsonProperty(element, util.image);
              const url = dataService.getJsonProperty(element, util.trimbimUrl);
              let manufacturer = null;
              if (manufacturersList && manufacturersList.length > 0) {
                manufacturer = manufacturersList.find(
                  e =>
                    e.id ===
                    dataService.getJsonProperty(
                      element,
                      util.readManufacturerId
                    )
                );
              }
              const entity: Product = {
                category: dataService.getJsonProperty(
                  element,
                  util.readCatalogType
                ),
                manufacturerId: dataService.getJsonProperty(
                  element,
                  util.readManufacturerId
                ),
                manufacturerName: manufacturer ? manufacturer.name : '-',
                productLineId: '',
                id: dataService.getJsonProperty(element, util.readId),
                name: '',
                diameter1Description: dataService.getJsonProperty(
                  element,
                  util.readD1Description
                ),
                diameter1: +dataService.getJsonProperty(element, util.readD1),
                valveAngle: dataService.getJsonProperty(
                  element,
                  util.readValveAngle
                ),
                pressureStage: dataService.getJsonProperty(
                  element,
                  util.readPressureStage
                ),
                image: imageUrl !== '-' ? imageUrl : util.noImage,
                maximumPressureDifference: dataService.getJsonProperty(
                  element,
                  util.readMaxPressureDiff
                ),
                minimumMediumTemperature: dataService.getJsonProperty(
                  element,
                  util.readMinTem
                ),
                maximumMediumTemperature: dataService.getJsonProperty(
                  element,
                  util.readMaxTem
                ),
                articleNumber: dataService.getJsonProperty(
                  element,
                  util.readArticleNumber
                ),
                gtin: dataService.getJsonProperty(element, util.readGTIN),
                trimbimUrl: url !== '-' ? url : undefined
              };
              entities.push(entity);
            });
            entities.sort((e1, e2) => {
              return e1.manufacturerName.toLocaleLowerCase() >
                e2.manufacturerName.toLocaleLowerCase()
                ? 1
                : e1.manufacturerName.toLocaleLowerCase() ===
                  e2.manufacturerName.toLocaleLowerCase()
                ? e1.category.toLocaleLowerCase() >
                  e2.category.toLocaleLowerCase()
                  ? 1
                  : e1.category.toLocaleLowerCase() ===
                    e2.category.toLocaleLowerCase()
                  ? 0
                  : -1
                : -1;
            });
            return entities;
          });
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
}
