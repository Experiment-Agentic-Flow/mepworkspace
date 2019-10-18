/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  DataAccessMsdsService,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as util from '@contentselectorworkspacenew/ps/util';
import { Product } from 'libs/ps/util/src/lib/models/product';
import { Store, select } from '@ngrx/store';
import * as fromPSState from '../+state/ps-shell.reducer';
import * as fromPSShellAction from './../+state/ps-shell.actions';
import { Subscription } from 'rxjs';
import { UserConfig } from 'libs/shared/utils/user-config/src/lib/user-config';
import { pumpDefaultCategory } from '@contentselectorworkspacenew/ps/util';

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
  cachedEntities = new Array<Product>();

  manufacturersSubscription: Subscription;

  productsSubscription: Subscription;

  isPumpSelector = false;
  selectedRowItem: any;

  ngOnInit() {
    this.isPumpSelector = UserConfig.category === pumpDefaultCategory;
    this.manufacturersSubscription = this.filtersStore
      .pipe(select(fromPSState.getManufacturers))
      .subscribe(data => {
        this.manufacturersList = data;
      });

    this.getEntities();
  }

  /**
   * Gets entities
   */
  getEntities() {
    this.productsStore.dispatch(fromPSShellAction.initiliazeProducts());

    this.productsSubscription = this.productsStore
      .pipe(select(fromPSState.getProducts))
      .subscribe(data => {
        this.cachedEntities = new Array<Product>();
        data.forEach((element: any) => {
          const imageUrl = this.dataService.getJsonProperty(
            element,
            util.image
          );
          const url = this.dataService.getJsonProperty(
            element,
            util.trimbimUrl
          );
          let manufacturer = null;
          if (this.manufacturersList && this.manufacturersList.length > 0) {
            manufacturer = this.manufacturersList.find(
              e =>
                e.id ===
                this.dataService.getJsonProperty(
                  element,
                  util.readManufacturerId
                )
            );
          }
          const entity: Product = {
            category: this.dataService.getJsonProperty(
              element,
              util.readCatalogType
            ),
            manufacturerId: this.dataService.getJsonProperty(
              element,
              util.readManufacturerId
            ),
            manufacturerName: manufacturer
              ? manufacturer.name
              : this.noPropValue,
            productLineId: this.stringEmpty,
            id: this.dataService.getJsonProperty(element, util.readId),
            name: this.stringEmpty,
            diameter1Description: this.dataService.getJsonProperty(
              element,
              util.readD1Description
            ),
            diameter1: +this.dataService.getJsonProperty(element, util.readD1),
            valveAngle: this.dataService.getJsonProperty(
              element,
              util.readValveAngle
            ),
            pressureStage: this.dataService.getJsonProperty(
              element,
              util.readPressureStage
            ),
            image: imageUrl !== this.noPropValue ? imageUrl : util.noImage,
            maximumPressureDifference: this.dataService.getJsonProperty(
              element,
              util.readMaxPressureDiff
            ),
            minimumMediumTemperature: this.dataService.getJsonProperty(
              element,
              util.readMinTem
            ),
            maximumMediumTemperature: this.dataService.getJsonProperty(
              element,
              util.readMaxTem
            ),
            articleNumber: this.dataService.getJsonProperty(
              element,
              util.readArticleNumber
            ),
            gtin: this.dataService.getJsonProperty(element, util.readGTIN),
            trimbimUrl: url !== this.noPropValue ? url : undefined
          };
          this.cachedEntities.push(entity);
        });
        this.cachedEntities.sort((e1, e2) => {
          return e1.manufacturerName.toLocaleLowerCase() >
            e2.manufacturerName.toLocaleLowerCase()
            ? 1
            : e1.manufacturerName.toLocaleLowerCase() ===
              e2.manufacturerName.toLocaleLowerCase()
            ? e1.category.toLocaleLowerCase() > e2.category.toLocaleLowerCase()
              ? 1
              : e1.category.toLocaleLowerCase() ===
                e2.category.toLocaleLowerCase()
              ? 0
              : -1
            : -1;
        });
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
