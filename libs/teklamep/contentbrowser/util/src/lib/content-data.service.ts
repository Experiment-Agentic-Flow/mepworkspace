/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { HttpHeaders } from '@angular/common/http';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { SearchFilterCategory } from './models/search-filter-category';
import { FilterProperties } from './models/filter-properties';
import { ContentService, PropertyConstants, ViewBodyFilter } from '@hcworkspace/teklamep/shared/content-service';
import { forkJoin, Observable } from 'rxjs';
import { ComponentBodyFilter } from 'libs/teklamep/shared/content-service/src/lib/models/component-filter-property';
import { map } from 'rxjs/operators';

@Injectable()
export class ContentDataService {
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
    const viewFilters = this.CreateViewFilters(filters);
    const componentsFilters = this.CreateComponentFilters(filters);
    const results = await this.contentService
      .getPaginatedDataByFilters(viewFilters, componentsFilters, pageIndex, numberOfItemsOnPage)
      .toPromise();
    const requests = [];
    results.items.forEach((element) => {
      const stabiContributors = element.contributors.find(
        (contributor) => contributor.provider === this.stabiContributorName
      );
      element.contributors = { stabi: stabiContributors };
      requests.push(this.getComponentFiles(stabiContributors.files.map((item) => item.fileId)));
    });
    const files: any = await forkJoin(requests).toPromise();
    const trimbimExtension = '.trb';
    files.forEach((file) => {
      const element = results.items.find((item) =>
        item.contributors.stabi.files.find((itemFile) => itemFile.fileId === file.items[0].identifier)
      );
      element.image = file.items.find((item) => !item.item.filePath.endsWith(trimbimExtension)).item.downloadUrl;
      element.trimbimUrl = file.items.find((item) => item.item.filePath.endsWith(trimbimExtension))?.item.downloadUrl;
    });

    return { data: results.items, usedFilters: filters };
  }

  /**
   * Get all manufacturers based on filters
   * @param filters
   */
  getAllManufacturersForFilters(filters: FilterProperties): Promise<any> {
    const bodyFilters = this.CreateViewFilters(filters);
    return this.getProductClassificationsItems(PropertyConstants.ManufacturerName, bodyFilters);
  }

  /**
   * Get all diameters based on filters
   * @param filters
   */
  getAllDiameters(filters: FilterProperties): Observable<any> {
    const bodyFilters = this.CreateViewFilters(filters);
    return this.contentService
      .getAllComponents(bodyFilters)
      .pipe(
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
    const bodyFilters = this.CreateViewFilters(filters);
    return this.contentService
      .getAllComponents(bodyFilters)
      .pipe(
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
    return filters;
  }

  private CreateComponentFilters(filterProperties: FilterProperties): ComponentBodyFilter[] {
    const filters: ComponentBodyFilter[] = [];
    //TODO: add the rest of the properties when they are available in TopazV3
    return filters;
  }
}
