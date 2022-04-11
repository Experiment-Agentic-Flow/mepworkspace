/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */
import { Injectable } from '@angular/core';
import { Guid } from 'guid-typescript';
import { SearchFilterCategory } from './models/search-filter-category';
import { FilterProperties, FilterValueType } from './models/filter-properties';
import {
  ComponentBodyFilter,
  ContentService,
  FileResponse,
  PropertyConstants,
  PropertyPath,
  ViewBodyFilter,
} from '@hcworkspace/teklamep/shared/content-service';
import { from, Observable, Subject } from 'rxjs';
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

  readonly hiddenComponentGroups = ['Pipes', 'Pipe Fittings'];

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
   * Get all manufacturers based on filters
   * @param filters
   */
  getAllManufacturersForFilters(filters: FilterProperties): Observable<any> {
    const bodyFilters = this.createViewFilters(filters);
    return from(this.getProductClassificationsItems(PropertyConstants.ManufacturerName, bodyFilters));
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
        this.getComponentContributors(source, propertyPath.contributorName),
        propertyPath.path
      );
    }
    return this.contentService.getJsonProperty(source, propertyPath.path);
  }

  getComponentContributors(source: any, contributorName: string) {
    return source.contributors.find((contributor) => contributor.provider === contributorName);
  }

  setMateriaImageAndGeometry(element: any): boolean {
    const materiaContributors = this.getComponentContributors(element, materiaContributorName);
    if (materiaContributors) {
      element.trimbimUrl = materiaContributors.data?.trimbnail;
      element.image = materiaContributors.data?.thumbnail;
      element.displayText = element.trimbimUrl ? undefined : 'noGeometry';
    }

    return element.displayText !== 'noGeometry';
  }

  setStabiImageAndGeometry(element: any) {
    const stabiContributors = this.getComponentContributors(element, stabiContributorName);
    const fileIds = stabiContributors.files.map((item) => item.fileId);

    if (fileIds.length) {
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
          field: additionalFilter.stabiFilterProperty,
          value: !Array.isArray(additionalFilter.value) ? additionalFilter.value : stringEmpty,
          operand: 'eq',
        });
      }
    });
    return filters;
  }

  private areFilterPropertiesEqual(firstFilter: FilterProperties, secondFilter: FilterProperties) {
    return (
      !!firstFilter &&
      !!secondFilter &&
      firstFilter.componentGroup === secondFilter.componentGroup &&
      firstFilter.discipline === secondFilter.discipline &&
      firstFilter.productType === secondFilter.productType &&
      firstFilter.manufacturers.length === secondFilter.manufacturers.length &&
      firstFilter.manufacturers.every((firstFilterArrayItem) =>
        secondFilter.manufacturers.includes(firstFilterArrayItem)
      ) &&
      firstFilter.additionalFilters.length === secondFilter.additionalFilters.length &&
      firstFilter.additionalFilters.every((firstFilterArrayItem) => {
        const secondFilterArrayItem = secondFilter.additionalFilters.find(
          (item) => item.name === firstFilterArrayItem.name
        );
        return secondFilterArrayItem
          ? (Array.isArray(firstFilterArrayItem.value) &&
              firstFilterArrayItem.value.length &&
              Array.isArray(secondFilterArrayItem.value) &&
              secondFilterArrayItem.value.length &&
              firstFilterArrayItem.value.length === secondFilterArrayItem.value.length &&
              firstFilterArrayItem.value.every((item) => secondFilterArrayItem.value.includes(item))) ||
              (!Array.isArray(firstFilterArrayItem.value) &&
                !Array.isArray(secondFilterArrayItem.value) &&
                firstFilterArrayItem.value === secondFilterArrayItem.value)
          : false;
      })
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
                filterProperties.additionalFilters.every((additionalFilter) =>
                  additionalFilter.hasValue()
                    ? Array.isArray(additionalFilter.value)
                      ? additionalFilter.valuesType === FilterValueType.Range
                        ? Number(this.getProperty(item, additionalFilter.propertyPath)) >=
                            Number(additionalFilter.value[0]) &&
                          Number(this.getProperty(item, additionalFilter.propertyPath)) <=
                            Number(additionalFilter.value[1])
                        : additionalFilter.value.includes(this.getProperty(item, additionalFilter.propertyPath))
                      : additionalFilter.value === this.getProperty(item, additionalFilter.propertyPath)
                    : true
                )
            )
            .slice((pageIndex - 1) * numberOfItemsOnPage, (pageIndex - 1) * numberOfItemsOnPage + numberOfItemsOnPage),
        }
      : undefined;
  }
}
