/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { HttpHeaders } from '@angular/common/http';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { SearchFilterCategory } from './models/search-filter-category';
import { FilterProperties } from './models/filter-properties';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';
import { PropertyConstants } from 'libs/teklamep/shared/content-service/src/lib/util/property-constants';
import { ViewBodyFilter } from 'libs/teklamep/shared/content-service/src/lib/models/body-filter-property';
import { EMPTY, Observable } from 'rxjs';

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

  constructor(private readonly contentService: ContentService) {}

  getComponentFiles(componentId: string): Observable<any> {
    // ------To be implemented
    // const url = `Components/${componentId}/Files?Provider=stabi&api-version=3.1`;
    // return this.httpClient.get(url);
    return EMPTY;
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
      await this.getProductClassificationsItems(PropertyConstants.ManufacturerName),
      true
    );
  }

  async getAllDisciplines() {
    return this.convertToFilterCategory(
      await this.getProductClassificationsItems(PropertyConstants.TradeDisciplines),
      true
    );
  }

  async getManufacturerOrDisciplineFilteredList(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const disciplineOrManufacturer = headingsList[0];
    const filterValue = headingsList[1];

    return this.convertToFilterCategory(
      await this.getFilteredDataByManufacturerOrDiscipline(
        PropertyConstants.ComponentGroup,
        disciplineOrManufacturer,
        filterValue
      ),
      true
    );
  }

  async getComponentGroupFilteredList(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const disciplineOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroup = headingsList[2];
    const componentGroupFilter: ViewBodyFilter = {
      property: PropertyConstants.ComponentGroup,
      values: [componentGroup],
    };
    return this.convertToFilterCategory(
      await this.getFilteredDataByManufacturerOrDiscipline(
        PropertyConstants.ProductType,
        disciplineOrManufacturer,
        manufacturerOrCategoryParam,
        [componentGroupFilter]
      ),
      false
    );
  }

  async getPaginatedDataByFilters(filterProperties: FilterProperties, pageIndex: number, numberOfItemsOnPage: number) {
    const filters = { ...filterProperties };
    // -------To be implemented
    // const results = await this.getData().then((data: any[]) =>
    //   data.filter(
    //     (item) =>
    //       (filters.manufacturers.length === 0 ? true : filters.manufacturers.includes(item.product.manufacturerName)) &&
    //       (!filters.discipline ? true : filters.discipline === item.product.tradeDisciplines) &&
    //       filters.componentGroup === item.product.componentGroup &&
    //       filters.productType === item.product.type &&
    //       item.contributors.stabi &&
    //       (!filters.diameter ? true : filters.diameter === item.contributors.stabi.data.templateAttributes.diameter1) &&
    //       (!filters.productSeries
    //         ? true
    //         : filters.productSeries === item.contributors.stabi.data.templateAttributes.productSeries)
    //   )
    // );
    // const dataResult =
    //   pageIndex >= results.length
    //     ? []
    //     : pageIndex + numberOfItemsOnPage >= results.length
    //     ? results.slice(pageIndex)
    //     : results.slice(pageIndex, pageIndex + numberOfItemsOnPage);
    // return { data: dataResult, usedFilters: filters };
    return { data: [], usedFilters: filters };
  }

  getAllManufacturersForFilters(filters: FilterProperties): Promise<any> {
    const bodyFilters = this.CreateViewFilters(filters);
    return this.getProductClassificationsItems(PropertyConstants.ManufacturerName, bodyFilters);
  }

  getAllDiameters(filters: FilterProperties): Promise<any> {
    // -----This implementation will be used when diameter will be added in TopazV3 product field
    // const bodyFilters = filters.CreateViewFilters();
    // return this.getProductClassificationsItems(PropertyConstants.Diameter, bodyFilters)
    // return this.getData().then((data: any[]) =>
    //   data
    //     .filter(
    //       (item) =>
    //         (filters.manufacturers.length !== 0
    //           ? filters.manufacturers.includes(item.product.manufacturerName)
    //           : filters.discipline === item.product.tradeDisciplines) &&
    //         filters.componentGroup === item.product.componentGroup &&
    //         filters.productType === item.product.type &&
    //         item.contributors.stabi
    //     )
    //     .map((item) => item.contributors.stabi.data.templateAttributes.diameter1)
    // );
    return EMPTY.toPromise();
  }

  getAllProductSeries(filters: FilterProperties): Promise<any> {
    // -----This implementation will be used when productSeries will be added in TopazV3 product field
    // const bodyFilters = filters.CreateViewFilters();
    // return this.getProductClassificationsItems(PropertyConstants.ProductSeries, bodyFilters)
    // return this.getData().then((data: any[]) =>
    //   data
    //     .filter(
    //       (item) =>
    //         (filters.manufacturers.length !== 0
    //           ? filters.manufacturers.includes(item.product.manufacturerName)
    //           : filters.discipline === item.product.tradeDisciplines) &&
    //         filters.componentGroup === item.product.componentGroup &&
    //         filters.productType === item.product.type &&
    //         item.contributors.stabi &&
    //         item.contributors.stabi.data.templateAttributes.productSeries
    //     )
    //     .map((item) => item.contributors.stabi.data.templateAttributes.productSeries)
    // );
    return EMPTY.toPromise();
  }

  private async getProductClassificationsItems(classifyBy: string, bodyFilters: ViewBodyFilter[] = []): Promise<any> {
    return await this.contentService
      .getProductClassifications(classifyBy, bodyFilters)
      .toPromise()
      .then((result) => result.classifications.items);
  }

  private getFilteredDataByManufacturerOrDiscipline(
    classificationProperty: string,
    disciplineOrManufacturer: string,
    filterValue: string,
    additionalFilters: ViewBodyFilter[] = []
  ) {
    if (disciplineOrManufacturer === this.discipline) {
      const disciplineFilter: ViewBodyFilter = {
        property: PropertyConstants.TradeDisciplines,
        values: [filterValue],
      };
      return this.getProductClassificationsItems(classificationProperty, [...additionalFilters, disciplineFilter]);
    }
    if (disciplineOrManufacturer === this.manufacturer) {
      const manufacturerFilter: ViewBodyFilter = {
        property: PropertyConstants.ManufacturerName,
        values: [filterValue],
      };
      return this.getProductClassificationsItems(classificationProperty, [...additionalFilters, manufacturerFilter]);
    }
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

  private CreateViewFilters(filterProperties: FilterProperties): ViewBodyFilter[] {
    const filters: ViewBodyFilter[] = [];
    if (filterProperties.manufacturers.length !== 0) {
      filters.push({
        property: PropertyConstants.ManufacturerName,
        values: filterProperties.manufacturers,
      });
    }
    if (filterProperties.discipline && !!filterProperties.discipline.trim()) {
      filters.push({
        property: PropertyConstants.TradeDisciplines,
        values: [filterProperties.discipline],
      });
    }
    if (filterProperties.componentGroup && !!filterProperties.componentGroup.trim()) {
      filters.push({
        property: PropertyConstants.ComponentGroup,
        values: [filterProperties.componentGroup],
      });
    }
    if (filterProperties.productType && !!filterProperties.productType.trim()) {
      filters.push({
        property: PropertyConstants.ProductType,
        values: [filterProperties.productType],
      });
    }
    //TODO: add the rest of the properties when they are available in TopazV3
    return filters;
  }
}
