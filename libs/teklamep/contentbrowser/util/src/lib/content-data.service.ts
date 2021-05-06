/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Inject, Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { SearchFilterCategory } from './models/search-filter-category';

@Injectable()
export class ContentDataService {
  readonly category = 'Category';
  readonly manufacturer = 'Manufacturer';
  readonly httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: UserConfig.AccessToken,
    }),
  };

  constructor(
    private readonly httpClient: HttpClient,
    @Inject('topazV3ConsumerUrl') private topazV3ConsumerUrl: string
  ) {}

  async getData() {
    const dataList: any = await this.httpClient
      .get(this.topazV3ConsumerUrl + 'Components?SearchText=stabi&api-version=3.1', this.httpOptions)
      .toPromise<any>().then((data)=>data.items);
    return dataList;
  }

  async getInitialData() {
    const mockedFilterCategories: SearchFilterCategory[] = [
      {
        filterKey: 'manufacturers',
        filterHeading: 'Manufacturer',
        filterValue: 'manufacturers',
        hasChildren: true,
        id: 'manufacturer_id',
        children: await this.getAllManufacturers(),
      },
      {
        filterKey: 'categories',
        filterHeading: 'Category',
        filterValue: 'categories',
        hasChildren: true,
        id: 'category_id',
        children: await this.getAllCategories(),
      },
    ];
    return mockedFilterCategories;
  }

  async getAllManufacturers() {
    return this.convertToFilterCategory(
      await this.getData().then((data) =>
        data.map((data) => {
          return data.manufacturerName;
        })
      ),
      true
    );
  }

  async getAllCategories() {
    return this.convertToFilterCategory(
      await this.getData().then((data) =>
        data.map((data) => {
          return data.componentGroup;
        })
      ),
      true
    );
  }

  async getManufacturerOrCategoryFilteredList(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const categoryOrManufacturer = headingsList[0];
    const filterValue = headingsList[1];
    // return of(
    //   this.getFilteredDataByManufacturerOrCategory(categoryOrManufacturer, filterValue).map(
    //     (data) => data.componentGroup
    //   )
    // );
    return this.convertToFilterCategory(
      (await this.getFilteredDataByManufacturerOrCategory(categoryOrManufacturer, filterValue)).map(
        (data) => data.componentGroup
      ),
      true
    )
  }

  async getComponentGroupFilteredList(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const categoryOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroup = headingsList[2];

    return this.convertToFilterCategory(
      (await this.getFilteredDataByComponentGroup(
        categoryOrManufacturer,
        manufacturerOrCategoryParam,
        componentGroup
      )).map((data) => data.productClass),
      true
    )
  }

  async getProductClassFilteredList(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const categoryOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroupParam = headingsList[2];
    const productClass = headingsList[3];

    return this.convertToFilterCategory(
      await this.getFilteredDataByProductClass(
        categoryOrManufacturer,
        manufacturerOrCategoryParam,
        componentGroupParam,
        productClass
      ).then((data) => data.map((data) => data.productType)),
      false
    )
  }

  async getFilteredDataByProductType(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const categoryOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroupParam = headingsList[2];
    const productClassParam = headingsList[3];
    const productType = headingsList[4];

    return this.convertToFilterCategory(
      await this.getFilteredDataByProductClass(
        categoryOrManufacturer,
        manufacturerOrCategoryParam,
        componentGroupParam,
        productClassParam
      ).then((data) => data.filter((data) => data.productType === productType)),
      false
    );
  }

  private getFilteredDataByManufacturerOrCategory(categoryOrManufacturer: string, filterValue: string) {
    console.log(categoryOrManufacturer);
    console.log(filterValue);
    if (categoryOrManufacturer === this.category) {
      return this.getData().then((data) => data.filter((data) => data.componentGroup === filterValue));   //TODO: check if filtering is correct
    }
    if (categoryOrManufacturer === this.manufacturer) {
      return this.getData().then((data) => data.filter((data) => data.manufacturerName === filterValue));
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

  private convertToFilterCategory(dataList: string[], hasChildren: boolean): SearchFilterCategory[] {
    dataList = [...new Set(dataList)];
    return dataList.map((value) => {
      const filterCategory: SearchFilterCategory = {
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
