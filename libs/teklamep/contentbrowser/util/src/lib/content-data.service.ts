/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Inject, Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { SearchFilterCategory } from './models/search-filter-category';
import { FilterProperties } from './models/filter-properties';

@Injectable()
export class ContentDataService {
  readonly discipline = 'Discipline';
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
      .get(
        this.topazV3ConsumerUrl +
          'Components?SearchMode=OR&Continent=EU&pageNumber=1&pageSize=100&sort[property]=string&sort[direction]=0&SearchText=stabi%20belimo',
        this.httpOptions
      )
      .toPromise<any>()
      .then(
        (data) => data.items,
        (error) => console.log(error)
      );

    return dataList;
  }

  getComponentFiles(componentId: string) {
    const url = this.topazV3ConsumerUrl + `Components/${componentId}/Files?Provider=stabi&api-version=3.1`;
    return this.httpClient.get(url);
  }

  async getInitialData() {
    const mockedFilterCategories: SearchFilterCategory[] = [
      {
        filterKey: 'manufacturers',
        filterHeading: this.manufacturer,
        filterValue: 'manufacturers',
        hasChildren: true,
        id: 'manufacturer_id',
        children: await this.getAllManufacturers(),
      },
      {
        filterKey: 'disciplines',
        filterHeading: this.discipline,
        filterValue: 'disciplines',
        hasChildren: true,
        id: 'discipline_id',
        children: await this.getAllDisciplines(),
      },
    ];
    return mockedFilterCategories;
  }

  async getAllManufacturers() {
    return this.convertToFilterCategory(
      await this.getData().then((data) =>
        data.map((data) => {
          console.log(data.product);

          return data.product.manufacturerName;
        })
      ),
      true
    );
  }

  async getAllDisciplines() {
    return this.convertToFilterCategory(
      await this.getData().then((data) =>
        data.map((data) => {
          return data.product.tradeDisciplines;
        })
      ),
      true
    );
  }

  async getManufacturerOrDisciplineFilteredList(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const disciplineOrManufacturer = headingsList[0];
    const filterValue = headingsList[1];
    // return of(
    //   this.getFilteredDataByManufacturerOrCategory(disciplineOrManufacturer, filterValue).map(
    //     (data) => data.componentGroup
    //   )
    // );
    return this.convertToFilterCategory(
      (await this.getFilteredDataByManufacturerOrDiscipline(disciplineOrManufacturer, filterValue)).map(
        (data) => data.product.componentGroup
      ),
      true
    );
  }

  async getComponentGroupFilteredList(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const disciplineOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroup = headingsList[2];

    return this.convertToFilterCategory(
      (
        await this.getFilteredDataByComponentGroup(
          disciplineOrManufacturer,
          manufacturerOrCategoryParam,
          componentGroup
        )
      ).map((data) => data.product.type),
      false
    );
  }

  async getFilteredDataByProductType(headingsList: string[]): Promise<any> {
    const disciplineOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroupParam = headingsList[2];
    const productType = headingsList[3];

    return await this.getFilteredDataByComponentGroup(
      disciplineOrManufacturer,
      manufacturerOrCategoryParam,
      componentGroupParam
    ).then((data) => data.filter((data) => data.product.type === productType));
  }

  async getPaginatedDataByFilters(filterProperties: FilterProperties, pageIndex: number, numberOfItemsOnPage: number) {
    const filters = { ...filterProperties };
    const results = await this.getData().then((data: any[]) =>
      data.filter(
        (item) =>
          (filters.manufacturers.length === 0 ? true : filters.manufacturers.includes(item.product.manufacturerName)) &&
          (!filters.discipline ? true : filters.discipline === item.product.tradeDisciplines) &&
          filters.componentGroup === item.product.componentGroup &&
          filters.productType === item.product.type &&
          item.contributors.stabi &&
          (!filters.diameter ? true : filters.diameter === item.contributors.stabi.data.templateAttributes.diameter1) &&
          (!filters.productSeries
            ? true
            : filters.productSeries === item.contributors.stabi.data.templateAttributes.productSeries)
      )
    );
    const dataResult =
      pageIndex >= results.length
        ? []
        : pageIndex + numberOfItemsOnPage >= results.length
        ? results.slice(pageIndex)
        : results.slice(pageIndex, pageIndex + numberOfItemsOnPage);
    return { data: dataResult, usedFilters: filters };
  }

  getAllManufacturersForFilters(filters: FilterProperties) {
    return this.getData().then((data: any[]) =>
      data
        .filter(
          (item) =>
            (filters.manufacturers.length !== 0
              ? filters.manufacturers.includes(item.product.manufacturerName)
              : filters.discipline === item.product.tradeDisciplines) &&
            filters.componentGroup === item.product.componentGroup &&
            filters.productType === item.product.type &&
            item.contributors.stabi
        )
        .map((item) => item.manufacturerName)
    );
  }

  getAllDiameters(filters: FilterProperties) {
    return this.getData().then((data: any[]) =>
      data
        .filter(
          (item) =>
            (filters.manufacturers.length !== 0
              ? filters.manufacturers.includes(item.product.manufacturerName)
              : filters.discipline === item.product.tradeDisciplines) &&
            filters.componentGroup === item.product.componentGroup &&
            filters.productType === item.product.type &&
            item.contributors.stabi
        )
        .map((item) => item.contributors.stabi.data.templateAttributes.diameter1)
    );
  }

  getAllProductSeries(filters: FilterProperties) {
    return this.getData().then((data: any[]) =>
      data
        .filter(
          (item) =>
            (filters.manufacturers.length !== 0
              ? filters.manufacturers.includes(item.product.manufacturerName)
              : filters.discipline === item.product.tradeDisciplines) &&
            filters.componentGroup === item.product.componentGroup &&
            filters.productType === item.product.type &&
            item.contributors.stabi &&
            item.contributors.stabi.data.templateAttributes.productSeries
        )
        .map((item) => item.contributors.stabi.data.templateAttributes.productSeries)
    );
  }

  private getFilteredDataByManufacturerOrDiscipline(disciplineOrManufacturer: string, filterValue: string) {
    if (disciplineOrManufacturer === this.discipline) {
      return this.getData().then((data) => data.filter((data) => data.product.tradeDisciplines === filterValue)); //TODO: check if filtering is correct
    }
    if (disciplineOrManufacturer === this.manufacturer) {
      return this.getData().then((data) => data.filter((data) => data.product.manufacturerName === filterValue));
    }
  }

  private getFilteredDataByComponentGroup(
    disciplineOrManufacturer: string,
    manufacturerOrCategoryParam: string,
    componentGroup: string
  ) {
    return this.getFilteredDataByManufacturerOrDiscipline(
      disciplineOrManufacturer,
      manufacturerOrCategoryParam
    ).then((data) => data.filter((data) => data.product.componentGroup === componentGroup));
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
