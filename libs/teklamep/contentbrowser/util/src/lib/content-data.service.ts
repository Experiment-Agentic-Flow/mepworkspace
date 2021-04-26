/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Inject, Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import * as data from './content-data.json';
import { FilterCategory } from '../../../../../shared/content-search/ui/src/lib/interfaces/filter-category';
import { Guid } from 'guid-typescript';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable()
export class ContentDataService {
  // dataList = data['default'];
  readonly category = 'category';
  readonly manufacturer = 'manufacturer';
  readonly httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: '206de9275d0755929e386b73e7ae8b0f',
    }),
  };

  constructor(
    private readonly httpClient: HttpClient,
    @Inject('topazV3ConsumerUrl') private topazV3ConsumerUrl: string
  ) {}

  async getData() {
    const dataList: any = await this.httpClient
      .get(this.topazV3ConsumerUrl + 'Components?SearchText=stabi&api-version=3.1', this.httpOptions)
      .toPromise();
    return dataList.items;
  }

  async getInitialData() {
    const mockedFilterCategories: FilterCategory[] = [
      {
        filterKey: 'manufacturers',
        filterHeading: 'manufacturer',
        filterValue: 'manufacturers',
        hasChildren: true,
        id: 'manufacturer_id',
        children: await this.getAllManufacturers(),
      },
      {
        filterKey: 'categories',
        filterHeading: 'category',
        filterValue: 'categories',
        hasChildren: true,
        id: 'category_id',
        children: await this.getAllCategories(),
      },
    ];
    console.log(mockedFilterCategories);
    return mockedFilterCategories;
  }

  async getAllManufacturers() {
    return (await this.getData()).map((data) => {
      return data.manufacturer;
    });
  }

  async getAllCategories() {
    return this.convertToFilterCategory(
      await this.getData().then((data) =>
        data.map((data) => {
          console.log(data);
          return data.manufacturerName;
        })
      ),
      true
    );
  }

  async getManufacturerOrCategoryFilteredList(headingsList: string[]): Promise<Observable<FilterCategory[]>> {
    const categoryOrManufacturer = headingsList[0];
    const filterValue = headingsList[1];
    // return of(
    //   this.getFilteredDataByManufacturerOrCategory(categoryOrManufacturer, filterValue).map(
    //     (data) => data.componentGroup
    //   )
    // );
    return of(
      this.convertToFilterCategory(
        (await this.getFilteredDataByManufacturerOrCategory(categoryOrManufacturer, filterValue)).map(
          (data) => data.componentGroup
        ),
        true
      )
    );
  }

  async getComponentGroupFilteredList(headingsList: string[]) {
    const categoryOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroup = headingsList[2];
    return of(
      this.convertToFilterCategory(
        await this.getFilteredDataByComponentGroup(
          categoryOrManufacturer,
          manufacturerOrCategoryParam,
          componentGroup
        ).then((data) => data.map((data) => data.productClass)),
        true
      )
    );
  }

  async getProductClassFilteredList(headingsList: string[]) {
    const categoryOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroupParam = headingsList[2];
    const productClass = headingsList[3];

    return of(
      this.convertToFilterCategory(
        await this.getFilteredDataByProductClass(
          categoryOrManufacturer,
          manufacturerOrCategoryParam,
          componentGroupParam,
          productClass
        ).then((data) => data.map((data) => data.productType)),
        true
      )
    );
  }

  getFilteredDataByProductType(headingsList: string[]) {
    const categoryOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroupParam = headingsList[2];
    const productClassParam = headingsList[3];
    const productType = headingsList[4];
    return of(
      this.getFilteredDataByProductClass(
        categoryOrManufacturer,
        manufacturerOrCategoryParam,
        componentGroupParam,
        productClassParam
      ).then((data) => data.filter((data) => data.productType === productType)),
      false
    );
  }

  private getFilteredDataByManufacturerOrCategory(categoryOrManufacturer: string, filterValue: string) {
    if (categoryOrManufacturer === this.category) {
      return this.getData().then((data) => data.filter((data) => data.manufacturerName === filterValue));
    }
    if (categoryOrManufacturer === this.manufacturer) {
      return this.getData().then((data) => data.filter((data) => data.manufacturer === filterValue));
    }
  }

  private getFilteredDataByComponentGroup(
    categoryOrManufacturer: string,
    manufacturerOrCategoryParam: string,
    componentGroup: string
  ) {
    return this.getFilteredDataByManufacturerOrCategory(
      categoryOrManufacturer,
      manufacturerOrCategoryParam
    ).then((data) => data.filter((data) => data.componentGroup === componentGroup));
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
    ).then((data) => data.filter((data) => data.productClass === productClass));
  }

  private convertToFilterCategory(dataList: string[], hasChildren: boolean): FilterCategory[] {
    dataList = [...new Set(dataList)];
    return dataList.map((value) => {
      const filterCategory: FilterCategory = {
        filterHeading: value,
        filterKey: value,
        hasChildren: hasChildren,
        filterValue: value,
        id: Guid.create().toString(),
      };
      return filterCategory;
    });
  }
}
