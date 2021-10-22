/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { HttpHeaders } from '@angular/common/http';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { SearchFilterCategory } from './models/search-filter-category';
import { FilterProperties } from './models/filter-properties';
import {
  ComponentBodyFilter,
  ContentService,
  PropertyConstants,
  ViewBodyFilter,
} from '@hcworkspace/teklamep/shared/content-service';
import { Observable, of } from 'rxjs';
import { first, map } from 'rxjs/operators';

@Injectable()
export class ContentDataService {
  static components: { items: any; filters: FilterProperties; haveloaded: boolean } = {
    items: undefined,
    filters: undefined,
    haveloaded: false,
  };
  readonly discipline = 'Discipline';
  readonly manufacturer = 'Manufacturer';
  readonly stabiContributorName = 'stabi';
  readonly httpOptions = {
    headers: new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: UserConfig.AccessToken,
    }),
  };
  readonly defaultComponentGroups = ['Valves', 'Mechanical Equipment'];

  constructor(private readonly contentService: ContentService) {}

  /**
   * Get file data based on the ids
   * @param fileIds
   */
  getComponentFiles(fileIds: string[]): Observable<any> {
    return this.contentService.getFiles(fileIds);
  }

  /**
   * Get the manufacturers and disciplines data
   */
  async getInitialData() {
    const mockedFilterCategories: SearchFilterCategory[] = [
      {
        filterKey: 'disciplines',
        filterHeading: this.discipline,
        filterValue: 'disciplines',
        hasChildren: true,
        id: 'discipline_id',
        children: await this.getAllDisciplines(),
      },
      {
        filterKey: 'manufacturers',
        filterHeading: this.manufacturer,
        filterValue: 'manufacturers',
        hasChildren: true,
        id: 'manufacturer_id',
        children: await this.getAllManufacturers(),
      },
    ];
    return mockedFilterCategories;
  }

  /**
   * Get default body filters
   */
  getDefaultBodyFilters() {
    const defaultBodyFilters = [
      {
        property: PropertyConstants.ComponentGroup,
        values: this.defaultComponentGroups,
      },
    ];
    return defaultBodyFilters;
  }

  /**
   * Get all manufacturers
   */
  async getAllManufacturers() {
    return this.convertToFilterCategory(
      await this.getProductClassificationsItems(PropertyConstants.ManufacturerName, this.getDefaultBodyFilters()),
      true
    );
  }

  /**
   * get all disciplines
   */
  async getAllDisciplines() {
    return this.convertToFilterCategory(
      await this.getProductClassificationsItems(PropertyConstants.TradeDisciplines, this.getDefaultBodyFilters()),
      true
    );
  }

  /**
   * Get the component group based on the discipline of manufacturer
   * @param headingsList
   */
  async getManufacturerOrDisciplineFilteredList(headingsList: string[]): Promise<SearchFilterCategory[]> {
    const disciplineOrManufacturer = headingsList[0];
    const filterValue = headingsList[1];

    return this.convertToFilterCategory(
      (
        await this.getFilteredDataByManufacturerOrDiscipline(
          PropertyConstants.ComponentGroup,
          disciplineOrManufacturer,
          filterValue
        )
      ).filter((componentGroup) => this.defaultComponentGroups.includes(componentGroup)),
      true
    );
  }

  /**
   * Get the product type based on discipline or manufacturer and component group
   * @param headingsList
   */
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

  /**
   * Get data paginated based on filters
   * @param filterProperties
   * @param pageIndex
   * @param numberOfItemsOnPage
   */
  async getPaginatedDataByFilters(filterProperties: FilterProperties, pageIndex: number, numberOfItemsOnPage: number) {
    const filters = { ...filterProperties };
    const results =
      this.checkPaginatedDataInCache(filters, pageIndex, numberOfItemsOnPage) ??
      (await this.contentService
        .getPaginatedDataByFilters(
          this.createViewFilters(filters),
          this.createComponentFilters(filters),
          pageIndex,
          numberOfItemsOnPage
        )
        .toPromise());
    results.items = results.items.filter((item) =>
      item.contributors.find((contributor) => contributor.provider === this.stabiContributorName)
    );
    results.items
      .filter((item) => !item.image || !item.trimbimUrl)
      .forEach((element) => {
        const stabiContributors = element.contributors.find(
          (contributor) => contributor.provider === this.stabiContributorName
        );
        const fileIds = stabiContributors.files.map((item) => item.fileId);
        if (fileIds.length) {
          this.getComponentFiles(fileIds)
            .pipe(first())
            .subscribe((file) => {
              const trimbimExtension = '.trb';
              const element = results.items.find((item) =>
                item.contributors
                  .find((contributor) => contributor.provider === this.stabiContributorName)
                  .files.find((itemFile) => itemFile.fileId === file.items[0].identifier)
              );
              element.image = file.items.find(
                (item) => !item.item.filePath.endsWith(trimbimExtension)
              ).item.downloadUrl;
              element.trimbimUrl = file.items.find((item) =>
                item.item.filePath.endsWith(trimbimExtension)
              )?.item.downloadUrl;
            });
        }
      });

    return { data: results.items, usedFilters: filters };
  }

  /**
   * Get all manufacturers based on filters
   * @param filters
   */
  getAllManufacturersForFilters(filters: FilterProperties): Promise<any> {
    const bodyFilters = this.createViewFilters(filters);
    return this.getProductClassificationsItems(PropertyConstants.ManufacturerName, bodyFilters);
  }

  /**
   * Get all diameters based on filters
   * @param filters
   */
  getAllDiameters(filters: FilterProperties): Observable<any> {
    return this.getAllComponents(filters).pipe(
      map((result) =>
        result
          .filter(
            (item) =>
              item.contributors.find((contributor) => contributor.provider === this.stabiContributorName)?.data
                .templateAttributes.diameter1Description
          )
          .map(
            (item) =>
              item.contributors.find((contributor) => contributor.provider === this.stabiContributorName).data
                .templateAttributes.diameter1Description
          )
      )
    );
  }

  /**
   * Get all product series based on filters
   * @param filters
   */
  getAllProductSeries(filters: FilterProperties): Observable<any> {
    return this.getAllComponents(filters).pipe(
      map((result) =>
        result
          .filter(
            (item) =>
              item.contributors.find((contributor) => contributor.provider === this.stabiContributorName)?.data
                .templateAttributes.productSeries
          )
          .map(
            (item) =>
              item.contributors.find((contributor) => contributor.provider === this.stabiContributorName).data
                .templateAttributes.productSeries
          )
      )
    );
  }

  private getAllComponents(filters: FilterProperties): Observable<any> {
    const bodyFilters = this.createViewFilters(filters);
    if (
      ContentDataService.components.items &&
      this.areFilterPropertiesEqual(filters, ContentDataService.components.filters)
    ) {
      ContentDataService.components.haveloaded = true;
      return of(ContentDataService.components.items);
    }
    return this.contentService.getAllComponents(bodyFilters).pipe(
      map((results) => {
        results = results.filter((item) =>
          item.contributors.find((contributor) => contributor.provider === this.stabiContributorName)
        );
        ContentDataService.components.items = results;
        ContentDataService.components.filters = filters;
        ContentDataService.components.haveloaded = true;
        return results;
      })
    );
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
    dataList.sort((a, b) => a.toString().localeCompare(b));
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

  private createViewFilters(filterProperties: FilterProperties): ViewBodyFilter[] {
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
    return filters;
  }

  private createComponentFilters(filterProperties: FilterProperties): ComponentBodyFilter[] {
    const filters: ComponentBodyFilter[] = [];
    //TODO: add the rest of the properties when they are available in TopazV3
    return filters;
  }

  private areFilterPropertiesEqual(firstFilter: FilterProperties, secondFilter: FilterProperties) {
    return (
      !!firstFilter &&
      !!secondFilter &&
      firstFilter.componentGroup === secondFilter.componentGroup &&
      firstFilter.diameter === secondFilter.diameter &&
      firstFilter.discipline === secondFilter.discipline &&
      firstFilter.productSeries === secondFilter.productSeries &&
      firstFilter.productType === secondFilter.productType &&
      firstFilter.manufacturers.length === secondFilter.manufacturers.length &&
      firstFilter.manufacturers.every((firstArrayItem) => secondFilter.manufacturers.includes(firstArrayItem))
    );
  }

  private checkPaginatedDataInCache(
    filterProperties: FilterProperties,
    pageIndex: number,
    numberOfItemsOnPage: number
  ) {
    return ContentDataService.components.haveloaded
      ? {
          items: ContentDataService.components.items
            .filter(
              (item) =>
                (filterProperties.manufacturers.length === 0
                  ? true
                  : filterProperties.manufacturers.includes(item.product.manufacturerName)) &&
                (!filterProperties.discipline ? true : filterProperties.discipline === item.product.tradeDisciplines) &&
                filterProperties.componentGroup === item.product.componentGroup &&
                filterProperties.productType === item.product.type &&
                item.contributors.find((contributor) => contributor.provider === this.stabiContributorName) &&
                (!filterProperties.diameter
                  ? true
                  : filterProperties.diameter ===
                    item.contributors.find((contributor) => contributor.provider === this.stabiContributorName).data
                      .templateAttributes.diameter1Description) &&
                (!filterProperties.productSeries
                  ? true
                  : filterProperties.productSeries ===
                    item.contributors.find((contributor) => contributor.provider === this.stabiContributorName).data
                      .templateAttributes.productSeries)
            )
            .slice((pageIndex - 1) * numberOfItemsOnPage, (pageIndex - 1) * numberOfItemsOnPage + numberOfItemsOnPage),
        }
      : undefined;
  }
}
