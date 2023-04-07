/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { SearchFilterCategory } from './models/search-filter-category';
import { AdditionalFilter, FilterProperties, FilterValueType } from './models/filter-properties';
import {
  ComponentBodyFilter,
  ContentService,
  FileResponse,
  PropertyConstants,
  PropertyPath,
  ViewBodyFilter,
} from '@hcworkspace/teklamep/shared/content-service';
import { Observable, Subject } from 'rxjs';
import { first, map } from 'rxjs/operators';
import { stringEmpty, stabiContributorName, materiaContributorName } from './util-data';

@Injectable()
export class ContentDataService {
  static components: { items: any[]; filters: FilterProperties; haveloaded: boolean } = {
    items: undefined,
    filters: undefined,
    haveloaded: false,
  };
  private readonly componentsSubject = new Subject<any[]>();
  readonly discipline = 'Discipline';
  readonly disciplineId = 'discipline_id';
  readonly manufacturer = 'Manufacturer';
  readonly manufacturerId = 'manufacturer_id';

  readonly hiddenComponentGroups = ['Pipes', 'Pipe Fittings', 'Sheet Metal']; // hide pipes, ducts and fittings

  constructor(private readonly contentService: ContentService) {}

  /**
   * Get file data based on the ids
   * @param fileIds
   */
  getComponentFiles(fileIds: string[]): Observable<FileResponse> {
    return this.contentService.getFiles(fileIds);
  }

  /**
   * Get file data based on the ids
   * @param fileIds
   */
  createView(filters: FilterProperties): Observable<any> {
    ContentDataService.components.items = [];
    ContentDataService.components.haveloaded = false;
    return this.contentService.getView(this.createViewFilters(filters));
  }

  /**
   * Get the component by id
   * @param id componentId
   * @returns component
   */
  getComponentById(id: string): Observable<any> {
    return this.contentService.getProductById(id);
  }

  /**
   * Get the manufacturers and disciplines data
   */
  async getInitialData() {
    let disciplines: SearchFilterCategory[];
    let manufacturers: SearchFilterCategory[];
    await this.getAllDisciplines().then(async (result) => {
      disciplines = this.convertToFilterCategory(result, true);
      return await this.getAllManufacturers(result).then(
        (resultedManufacturers) => (manufacturers = resultedManufacturers)
      );
    });
    const mockedFilterCategories: SearchFilterCategory[] = [
      {
        filterKey: 'disciplines',
        filterHeading: this.discipline,
        filterValue: 'disciplines',
        hasChildren: true,
        id: this.disciplineId,
        children: disciplines,
      },
      {
        filterKey: 'manufacturers',
        filterHeading: this.manufacturer,
        filterValue: 'manufacturers',
        hasChildren: true,
        id: this.manufacturerId,
        children: manufacturers,
      },
    ];
    return mockedFilterCategories;
  }

  /**
   * Get all manufacturers
   */
  async getAllManufacturers(disciplines: string[]): Promise<SearchFilterCategory[]> {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: disciplines,
    };
    return await this.getProductClassificationsItems(PropertyConstants.ComponentGroup, [disciplineFilter]).then(
      async (result) => {
        const componentGroups = result.filter((item: string) => !this.hiddenComponentGroups.includes(item));
        const componentGroupsFilter: ViewBodyFilter = {
          property: PropertyConstants.ComponentGroup,
          values: componentGroups,
        };
        return this.convertToFilterCategory(
          await this.getProductClassificationsItems(PropertyConstants.ManufacturerName, [componentGroupsFilter]),
          true
        );
      }
    );
  }

  /**
   * get all disciplines
   */
  async getAllDisciplines(): Promise<string[]> {
    return await this.getProductClassificationsItems(PropertyConstants.TradeDisciplines);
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
      ).filter((componentGroup) => !this.hiddenComponentGroups.includes(componentGroup)),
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
    const results = this.checkPaginatedDataInCache(filterProperties, pageIndex, numberOfItemsOnPage) ??
      (await this.contentService
        .getPaginatedDataByFilters(
          this.createViewFilters(filterProperties),
          this.createComponentFilters(filterProperties),
          pageIndex,
          numberOfItemsOnPage
        )
        .toPromise()) ?? { items: [] };

    results.items
      .filter((item) => !item.trimbimUrl)
      .forEach((element) => {
        this.setImageAndGeometry(element);
      });

    return { data: results.items, usedFilters: filterProperties };
  }

  /**
   * Set the trimbim and image on the element
   * @param fileResponse
   * @param element
   */
  setImageAndTrimbimFromFileResponse(fileResponse: FileResponse, element: any) {
    if (!fileResponse || !fileResponse.items) {
      return;
    }
    const trimbimExtension = '.trb';
    element.image = fileResponse.items.find((item) => !item.item.filePath.endsWith(trimbimExtension))?.item.downloadUrl;
    element.trimbimUrl = fileResponse.items.find((item) =>
      item.item.filePath.endsWith(trimbimExtension)
    )?.item.downloadUrl;
  }

  /**
   * Get all disciplines based on component group
   * @param filters
   */
  getDisciplinesByComponentGroup(comonentGroup: string): Promise<any> {
    const bodyFilters = this.createViewFilters({
      additionalFilters: [],
      discipline: stringEmpty,
      manufacturers: [],
      productType: stringEmpty,
      componentGroup: comonentGroup,
    });
    return this.getProductClassificationsItems(PropertyConstants.TradeDisciplines, bodyFilters);
  }

  /**
   * Get all disciplines based on product type
   * @param filters
   */
  getDisciplinesByProductType(productType: string): Promise<any> {
    const bodyFilters = this.createViewFilters({
      additionalFilters: [],
      discipline: stringEmpty,
      manufacturers: [],
      productType: productType,
      componentGroup: stringEmpty,
    });
    return this.getProductClassificationsItems(PropertyConstants.TradeDisciplines, bodyFilters);
  }

  /**
   * Get all componentGroups based on product type
   * @param filters
   */
  getComponentGroupsByProductType(productType: string): Promise<any> {
    const bodyFilters = this.createViewFilters({
      additionalFilters: [],
      discipline: stringEmpty,
      manufacturers: [],
      productType: productType,
      componentGroup: stringEmpty,
    });
    return this.getProductClassificationsItems(PropertyConstants.ComponentGroup, bodyFilters);
  }

  /**
   * Get all values of the specified property
   * @param filters
   */
  getAllPropertyValues(propertyPath: PropertyPath): Observable<any> {
    return this.componentsSubject.pipe(
      map((result) =>
        result
          .filter((item) => this.getProperty(item, propertyPath) !== '-')
          .map((item) => this.getProperty(item, propertyPath))
      )
    );
  }

  getProperty(source: any, propertyPath: PropertyPath): string {
    if (propertyPath.contributorName) {
      return this.contentService.getJsonProperty(
        this.contentService.getComponentContributors(source, propertyPath.contributorName),
        propertyPath.path
      );
    }
    return this.contentService.getJsonProperty(source, propertyPath.path);
  }

  setMateriaImageAndGeometry(element: any): boolean {
    const materiaContributors = this.contentService.getComponentContributors(element, materiaContributorName);
    if (materiaContributors) {
      element.trimbimUrl = materiaContributors.data?.trimbnail;
      element.image = materiaContributors.data?.thumbnail;
      element.displayText = element.trimbimUrl ? undefined : 'noGeometry';
    }

    return element.displayText !== 'noGeometry';
  }

  setStabiImageAndGeometry(element: any) {
    const stabiContributors = this.contentService.getComponentContributors(element, stabiContributorName);
    const fileIds = stabiContributors.files?.map((item) => item.fileId);

    if (fileIds && fileIds.length) {
      const availableGeometries = stabiContributors.files.filter((file) => file.filePath.endsWith('.trb'));
      if (availableGeometries.length) {
        element.displayText = undefined;
      }
      this.getComponentFiles(fileIds)
        .pipe(first())
        .subscribe((file) => {
          if (file.items && fileIds.includes(file.items[0].identifier)) {
            this.setImageAndTrimbimFromFileResponse(file, element);
          }
        });
    }
  }

  setImageAndGeometry(element: any) {
    element.displayText = 'noGeometry';
    if (!this.setMateriaImageAndGeometry(element)) {
      this.setStabiImageAndGeometry(element);
    }
  }

  getAllComponents(filters: FilterProperties): void {
    if (
      ContentDataService.components.items &&
      this.areFilterPropertiesEqual(filters, ContentDataService.components.filters)
    ) {
      ContentDataService.components.haveloaded = true;
      this.componentsSubject.next(ContentDataService.components.items);
      return;
    }
    const bodyFilters = this.createViewFilters(filters);
    this.contentService.getAllComponents(bodyFilters).subscribe((results) => {
      ContentDataService.components.filters = filters;
      ContentDataService.components.items = results;
      ContentDataService.components.haveloaded = true;
      this.componentsSubject.next(results);
    });
  }

  getAllSearchComponents(searchValue: string, bodyFilters: ViewBodyFilter[]): Observable<any> {
    return this.contentService.getAllSearchComponents(searchValue, bodyFilters);
  }

  private async getProductClassificationsItems(classifyBy: string, bodyFilters: ViewBodyFilter[] = []): Promise<any> {
    return await this.contentService
      .getProductClassifications(classifyBy, bodyFilters)
      .toPromise()
      .then((result) => result?.classifications.items);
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
    dataList = [...new Set(dataList)].sort();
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
    filterProperties.additionalFilters.forEach((additionalFilter) => {
      if (additionalFilter.hasValue()) {
        filters.push({
          field: additionalFilter.serviceCallFilterProperty,
          value: !Array.isArray(additionalFilter.value) ? additionalFilter.value : stringEmpty,
          operand: 'eq',
        });
      }
    });
    return filters;
  }

  /**
   * Check if the main filter properties are equal (doesn't look into additionalProperties)
   * @param firstFilter
   * @param secondFilter
   * @returns
   */
  public areMainFilterPropertiesEqual(firstFilter: FilterProperties, secondFilter: FilterProperties): boolean {
    return (
      !!firstFilter &&
      !!secondFilter &&
      firstFilter.componentGroup.toLowerCase() === secondFilter.componentGroup.toLowerCase() &&
      firstFilter.discipline.toLowerCase() === secondFilter.discipline.toLowerCase() &&
      firstFilter.productType.toLowerCase() === secondFilter.productType.toLowerCase() &&
      firstFilter.manufacturers.length === secondFilter.manufacturers.length &&
      firstFilter.manufacturers.every((firstFilterManufacturer) =>
        secondFilter.manufacturers.includes(firstFilterManufacturer)
      ) &&
      firstFilter.additionalFilters.length === secondFilter.additionalFilters.length
    );
  }

  public areFilterPropertiesEqual(firstFilter: FilterProperties, secondFilter: FilterProperties): boolean {
    const areMainFilterPropertiesEqual = this.areMainFilterPropertiesEqual(firstFilter, secondFilter);
    let areAdditionalFiltersEqual = true;
    if (areMainFilterPropertiesEqual) {
      const sortedAdditionaFilters1 = firstFilter.additionalFilters.sort((item1, item2) =>
        item1.name.localeCompare(item2.name)
      );
      const sortedAdditionaFilters2 = secondFilter.additionalFilters.sort((item1, item2) =>
        item1.name.localeCompare(item2.name)
      );
      for (const [i, additionaFilter1] of sortedAdditionaFilters1.entries()) {
        const additionaFilter2 = sortedAdditionaFilters2[i];
        areAdditionalFiltersEqual = areAdditionalFiltersEqual && additionaFilter1.equal(additionaFilter2);
        if (!areAdditionalFiltersEqual) {
          break;
        }
      }
    }
    return areMainFilterPropertiesEqual && areAdditionalFiltersEqual;
  }

  /**
   * Checks if the cache contains items and if it does return items from there
   * @param filterProperties
   * @param pageIndex The page number to return
   * @param numberOfItemsOnPage the number of items on the page
   * @returns items paginated
   */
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
                this.checkProductFilters(item.product, filterProperties) &&
                this.checkAdditionalFilters(item, filterProperties.additionalFilters)
            )
            .slice((pageIndex - 1) * numberOfItemsOnPage, (pageIndex - 1) * numberOfItemsOnPage + numberOfItemsOnPage),
        }
      : undefined;
  }

  /**
   * Checks if the main filters in filterProperties contains specific values from the productProperties
   * @param productProperties Topaz entity Product properties
   * @param filterProperties
   * @returns true if all main filterProperties contains the values from productProperties, false otherwise
   */
  private checkProductFilters(productProperties: any, filterProperties: FilterProperties): boolean {
    let result = true;
    if (filterProperties.manufacturers.length !== 0) {
      result = result && filterProperties.manufacturers.includes(productProperties.manufacturerName);
    }
    if (filterProperties.discipline) {
      result = result && filterProperties.discipline.toLowerCase() === productProperties.tradeDisciplines.toLowerCase();
    }
    return (
      result &&
      filterProperties.componentGroup.toLowerCase() === productProperties.componentGroup.toLowerCase() &&
      filterProperties.productType.toLowerCase() === productProperties.type.toLowerCase()
    );
  }

  /**
   * Checks if the additionalFilters contains specific values from the item
   * @param item Topaz entity
   * @param additionalFilters
   * @returns true if all additionaFilters contains the values from the item, false otherwise
   */
  private checkAdditionalFilters(item: any, additionalFilters: AdditionalFilter[]): boolean {
    let result = true;
    const additionalFiltersWithValue = additionalFilters.filter((filter) => filter.hasValue());
    for (const additionalFilter of additionalFiltersWithValue) {
      const itemValue = this.getProperty(item, additionalFilter.propertyPath);
      if (additionalFilter.valuesType === FilterValueType.Range) {
        const lowestValue = Number(additionalFilter.value[0]);
        const highestValue = Number(additionalFilter.value[1]);
        result = Number(itemValue) >= lowestValue && Number(itemValue) <= highestValue;
      } else {
        result = Array.isArray(additionalFilter.value)
          ? additionalFilter.value.includes(itemValue)
          : additionalFilter.value === itemValue;
      }
      if (!result) {
        break;
      }
    }
    return result;
  }
}
