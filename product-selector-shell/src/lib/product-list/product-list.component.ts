/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit } from '@angular/core';
import {
  DataAccessMsdsService,
  Manufacturer
} from '@contentselectorworkspacenew/shared/data-access-msds';
import * as util from 'libs/ps/util/src/lib/util-data';
import { Product } from 'libs/ps/util/src/lib/models/product';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.scss']
})
export class ProductListComponent implements OnInit {
  constructor(private readonly dataService: DataAccessMsdsService) {}

  private readonly stringEmpty = '';
  private readonly noPropValue = '-';

  categories = new Array<string>();
  manufacturersList = new Array<Manufacturer>();
  cachedEntities = new Array<Product>();
  ngOnInit() {
    this.categories = util.valvesCategories;
    this.getManufacturers();
    this.getEntities();
  }

  getManufacturers() {
    this.dataService
      .getManufacturersAndProductLines('Piping', this.categories)
      .subscribe(data => {
        this.manufacturersList = data;
        console.log(data);
      });
  }
  /**
   * Gets entities
   */
  getEntities() {
    const manufacturersIds = this.manufacturersList.map(m => m.id);
    const diameter = undefined;
    this.cachedEntities = new Array<Product>();
    this.dataService
      .getProductList(this.categories, manufacturersIds, diameter)
      .subscribe(result => {
        result.forEach((element: any) => {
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
        console.log(this.cachedEntities);
      });
  }
}
