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
import { EMPTY, Observable, of, Subject } from 'rxjs';
import { first, map, switchMap } from 'rxjs/operators';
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
    const result = this.contentService.getFiles(fileIds);
    if (!result) {
      return EMPTY;
    } else {
      return result;
    }
  }

  /**
   * Get file data based on the ids
   * @param fileIds
   */
  createView(filters: FilterProperties): Observable<any> {
    const result = this.contentService.getView(this.createViewFilters(filters));
    if (!result) {
      return EMPTY;
    } else {
      return result;
    }
  }

  /**
   * Get the component by id
   * @param id componentId
   * @returns component
   */
  getComponentById(id: string): Observable<any> {
    const result = this.contentService.getProductById(id);
    if (!result) {
      return EMPTY;
    } else {
      return result;
    }
  }

  /**
   * Get the manufacturers and disciplines data
   */
  getInitialData(): Observable<SearchFilterCategory[]> {
    return this.getAllDisciplines().pipe(
      switchMap((result) => {
        return this.getAllManufacturers(result).pipe(
          map((resultMa) => {
            let disciplines = this.convertToFilterCategory(result, true);
            return [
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
                children: resultMa,
              },
            ];
          })
        );
      })
    );
  }

  /**
   * Get all manufacturers
   */
  getAllManufacturers(disciplines: string[]): Observable<SearchFilterCategory[]> {
    const disciplineFilter: ViewBodyFilter = {
      property: PropertyConstants.TradeDisciplines,
      values: disciplines,
    };
    return this.getProductClassificationsItems(PropertyConstants.ComponentGroup, [disciplineFilter]).pipe(
      switchMap((result) => {
        const componentGroups = result.filter((item: string) => !this.hiddenComponentGroups.includes(item));
        const componentGroupsFilter: ViewBodyFilter = {
          property: PropertyConstants.ComponentGroup,
          values: componentGroups,
        };
        return this.getProductClassificationsItems(PropertyConstants.ManufacturerName, [componentGroupsFilter]).pipe(
          map((resultBasedOnCG) => this.convertToFilterCategory(resultBasedOnCG, true))
        );
      })
    );
  }

  /**
   * get all disciplines
   */
  getAllDisciplines(): Observable<string[]> {
    return this.getProductClassificationsItems(PropertyConstants.TradeDisciplines);
  }

  /**
   * Get the component group based on the discipline of manufacturer
   * @param headingsList
   */
  getManufacturerOrDisciplineFilteredList(headingsList: string[]): Observable<SearchFilterCategory[]> {
    const disciplineOrManufacturer = headingsList[0];
    const filterValue = headingsList[1];

    return this.getFilteredDataByManufacturerOrDiscipline(
      PropertyConstants.ComponentGroup,
      disciplineOrManufacturer,
      filterValue
    ).pipe(
      map((componentGroupList) => {
        console.log(componentGroupList);

        var filterResult = componentGroupList?.filter(
          (componentGroupList) => !this.hiddenComponentGroups.includes(componentGroupList)
        );

        console.log(filterResult);

        // const filterResult = Array.isArray(componentGroupList)
        //   ? componentGroupList.filter((componentGroupList) => this.hiddenComponentGroups.includes(componentGroupList))
        //   : [];

        // if (filterResult.length == 0) {
        //   return EMPTY;
        // } else {
        //   return this.convertToFilterCategory(filterResult, true);
        // }
        const var1 = this.convertToFilterCategory(filterResult, true);
        console.log(var1);
        return var1;
      })
    );
  }

  /**
   * Get the product type based on discipline or manufacturer and component group
   * @param headingsList
   */
  getComponentGroupFilteredList(headingsList: string[]): Observable<SearchFilterCategory[]> {
    const disciplineOrManufacturer = headingsList[0];
    const manufacturerOrCategoryParam = headingsList[1];
    const componentGroup = headingsList[2];
    const componentGroupFilter: ViewBodyFilter = {
      property: PropertyConstants.ComponentGroup,
      values: [componentGroup],
    };

    return this.getFilteredDataByManufacturerOrDiscipline(
      PropertyConstants.ProductType,
      disciplineOrManufacturer,
      manufacturerOrCategoryParam,
      [componentGroupFilter]
    ).pipe(map((result) => this.convertToFilterCategory(result, false)));
  }

  /**
   * Get data paginated based on filters
   * @param filterProperties
   * @param pageIndex
   * @param numberOfItemsOnPage
   */
  getPaginatedDataByFilters(
    filterProperties: FilterProperties,
    pageIndex: number,
    numberOfItemsOnPage: number
  ): Observable<any> {
    if (!filterProperties) {
      return of();
    }
    var items = this.checkPaginatedDataInCache(filterProperties, pageIndex, numberOfItemsOnPage);
    if (!items) {
      this.contentService
        .getPaginatedDataByFilters(
          this.createViewFilters(filterProperties),
          this.createComponentFilters(filterProperties),
          pageIndex,
          numberOfItemsOnPage
        )
        .pipe(
          map((results) => {
            if (!results || !results.items) {
              return { data: [], usedFilters: filterProperties };
            }

            results.items.filter((items) => !items.trimbimUrl);
            results.items.forEach((element) => this.setImageAndGeometry(element));
            return { data: results.items, usedFilters: filterProperties };
          })
        );
    } else {
      return of(items);
    }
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
  getDisciplinesByComponentGroup(componentGroup: string): Observable<any> {
    const bodyFilters = this.createViewFilters({
      additionalFilters: [],
      discipline: stringEmpty,
      manufacturers: [],
      productType: stringEmpty,
      componentGroup: componentGroup,
    });
    const result = this.getProductClassificationsItems(PropertyConstants.TradeDisciplines, bodyFilters);
    if (!result) {
      return EMPTY;
    } else {
      return result;
    }
  }

  /**
   * Get all disciplines based on product type
   * @param filters
   */
  getDisciplinesByProductType(productType: string): Observable<any> {
    const bodyFilters = this.createViewFilters({
      additionalFilters: [],
      discipline: stringEmpty,
      manufacturers: [],
      productType: productType,
      componentGroup: stringEmpty,
    });
    const result = this.getProductClassificationsItems(PropertyConstants.TradeDisciplines, bodyFilters);
    if (!result) {
      return EMPTY;
    } else {
      return result;
    }
  }

  /**
   * Get all componentGroups based on product type
   * @param filters
   */
  getComponentGroupsByProductType(productType: string): Observable<any> {
    const bodyFilters = this.createViewFilters({
      additionalFilters: [],
      discipline: stringEmpty,
      manufacturers: [],
      productType: productType,
      componentGroup: stringEmpty,
    });
    const result = this.getProductClassificationsItems(PropertyConstants.ComponentGroup, bodyFilters);
    if (!result) {
      return EMPTY;
    } else {
      return result;
    }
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
    const result = this.contentService.getAllSearchComponents(searchValue, bodyFilters);
    if (!result) {
      return EMPTY;
    } else {
      return result;
    }
  }

  private getProductClassificationsItems(classifyBy: string, bodyFilters: ViewBodyFilter[] = []): Observable<any> {
    return this.contentService
      .getProductClassifications(classifyBy, bodyFilters)
      .pipe(map((result) => result?.classifications.items));
  }

  private getFilteredDataByManufacturerOrDiscipline(
    classificationProperty: string,
    disciplineOrManufacturer: string,
    filterValue: string,
    additionalFilters: ViewBodyFilter[] = []
  ): Observable<any> {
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
    return EMPTY;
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

  private areFilterPropertiesEqual(firstFilter: FilterProperties, secondFilter: FilterProperties): boolean {
    const areMainFilterPropertiesEqual =
      !!firstFilter &&
      !!secondFilter &&
      firstFilter.componentGroup.toLowerCase() === secondFilter.componentGroup.toLowerCase() &&
      firstFilter.discipline.toLowerCase() === secondFilter.discipline.toLowerCase() &&
      firstFilter.productType.toLowerCase() === secondFilter.productType.toLowerCase() &&
      firstFilter.manufacturers.length === secondFilter.manufacturers.length &&
      firstFilter.manufacturers.every((firstFilterManufacturer) =>
        secondFilter.manufacturers.includes(firstFilterManufacturer)
      ) &&
      firstFilter.additionalFilters.length === secondFilter.additionalFilters.length;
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
    //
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
