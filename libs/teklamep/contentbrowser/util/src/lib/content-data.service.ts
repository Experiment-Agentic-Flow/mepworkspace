/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { of } from 'rxjs';
import * as data from './content-data.json';

@Injectable()
export class ContentDataService {
  dataList = data['default'];
  readonly category = 'category';
  readonly manufacturer = 'manufacturer';

  constructor() {}

  getData() {
    return this.dataList;
  }

  getAllManufacturers() {
    return this.getData().map((data) => {
      return data.manufacturer;
    });
  }

  getAllCategories() {
    return this.getData().map((data) => {
      return data.category;
    });
  }

  getManufacturerOrCategoryFilteredList(categoryOrManufacturer: string, filterValue: string) {
    return of(
      this.getFilteredDataByManufacturerOrCategory(categoryOrManufacturer, filterValue).map(
        (data) => data.componentGroup
      )
    );
  }

  getComponentGroupFilteredList(
    categoryOrManufacturer: string,
    manufacturerOrCategoryParam: string,
    componentGroup: string
  ) {
    return of(
      this.getFilteredDataByComponentGroup(categoryOrManufacturer, manufacturerOrCategoryParam, componentGroup).map(
        (data) => data.productClass
      )
    );
  }

  getProductClassFilteredList(
    categoryOrManufacturer: string,
    manufacturerOrCategoryParam: string,
    componentGroupParam: string,
    productClass: string
  ) {
    return of(
      this.getFilteredDataByProductClass(
        categoryOrManufacturer,
        manufacturerOrCategoryParam,
        componentGroupParam,
        productClass
      ).map((data) => data.productType)
    );
  }

  getFilteredDataByProductType(
    categoryOrManufacturer: string,
    manufacturerOrCategoryParam: string,
    componentGroupParam: string,
    productClassParam: string,
    productType: string
  ) {
    return of(
      this.getFilteredDataByProductClass(
        categoryOrManufacturer,
        manufacturerOrCategoryParam,
        componentGroupParam,
        productClassParam
      ).filter((data) => data.productType === productType)
    );
  }

  private getFilteredDataByManufacturerOrCategory(categoryOrManufacturer: string, filterValue: string) {
    if (categoryOrManufacturer === this.category) {
      return this.getData().filter((data) => data.category === filterValue);
    }
    if (categoryOrManufacturer === this.manufacturer) {
      return this.getData().filter((data) => data.manufacturer === filterValue);
    }
  }

  private getFilteredDataByComponentGroup(
    categoryOrManufacturer: string,
    manufacturerOrCategoryParam: string,
    componentGroup: string
  ) {
    return this.getFilteredDataByManufacturerOrCategory(categoryOrManufacturer, manufacturerOrCategoryParam).filter(
      (data) => data.componentGroup === componentGroup
    );
  }

  private getFilteredDataByProductClass(
    categoryOrManufacturer: string,
    manufacturerOrCategoryParam: string,
    componentGroupParam: string,
    productClass: string
  ) {
    return this.getFilteredDataByComponentGroup(
      categoryOrManufacturer,
      manufacturerOrCategoryParam,
      componentGroupParam
    ).filter((data) => data.productClass === productClass);
  }
}
