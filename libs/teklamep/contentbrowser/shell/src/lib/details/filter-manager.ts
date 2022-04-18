/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  AdditionalFilter,
  ContentDataService,
  FilterProperties,
  FilterValueType,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyPath } from '@hcworkspace/teklamep/shared/content-service';
import { DropdownFilter, DropdownFilterItem, FilterData, FilterType } from '@hcworkspace/teklamep/shared/filters';
import { Guid } from 'guid-typescript';
import { Observable, Subject } from 'rxjs';
import { first } from 'rxjs/operators';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { CbDropdownFilter, CbSliderFilter } from '../models/content-browser-filters';
import { SelectedPropertyFilter } from '../models/selected-property-filter';
import { SliderFilterItem } from '@hcworkspace/teklamep/shared/filters';

export class FilterManager {
  UpdateAvailableFiltersSubject = new Subject<any>();
  selectedPropertyFilters: SelectedPropertyFilter[] = [];
  readonly dataService: ContentDataService;
  readonly filterProperties: FilterProperties;
  private readonly filterData: FilterData;
  private readonly contentBrowserFacade: ContentBrowserFacade;

  constructor(
    filterData: FilterData,
    dataService: ContentDataService,
    filterProperties: FilterProperties,
    contentBrowserFacade: ContentBrowserFacade
  ) {
    this.filterData = filterData;
    this.dataService = dataService;
    this.filterProperties = filterProperties;
    this.contentBrowserFacade = contentBrowserFacade;
  }

  /**
   * Try update the main filters - Manufacturers, ProductType, ComponentGroup, Discipline
   * @param filterPropertyPath
   * @param value The value to be updated with
   * @returns True if the any of the mantioned filters were updated, False otherwise
   */
  tryUpdateMainFilters(filters: FilterProperties, filterPropertyPath: string, value: any): boolean {
    if (filterPropertyPath === ComponentPropertyPathConstants.ManufacturerNamePath.path) {
      this.filterProperties.manufacturers = value;
      filters.manufacturers = value;
      return true;
    }
    return false;
  }

  updateAvailableFilterData(selection: any, filter: CbDropdownFilter | CbSliderFilter) {
    const existingFilter = this.selectedPropertyFilters.find(
      (item) => item.propertyPath.path === filter.propertyPath.path
    );
    //Check if the user deselects the entire filter
    if (!selection || (Array.isArray(selection) && !selection.length)) {
      this.selectedPropertyFilters = this.selectedPropertyFilters.filter((item) => item !== existingFilter);
      this.UpdateAvailableFiltersSubject.next({
        filters: this.selectedPropertyFilters,
        selectionFilter: filter,
        resetFilters: true,
      });
    } else if (
      //Check if the user is changing selection
      existingFilter
    ) {
      (existingFilter.values = Array.isArray(selection) ? selection : [selection]),
        this.UpdateAvailableFiltersSubject.next({
          filters: this.selectedPropertyFilters,
          selectionFilter: filter,
          resetFilters: true,
        });
    } else {
      //user is selecting a filter
      const propertyFilter: SelectedPropertyFilter = {
        propertyPath: filter.propertyPath,
        values: Array.isArray(selection) ? selection : [selection],
        valuesType: filter instanceof CbSliderFilter ? FilterValueType.Range : FilterValueType.Standard,
      };

      this.selectedPropertyFilters.push(propertyFilter);

      this.UpdateAvailableFiltersSubject.next({
        filters: [propertyFilter],
        selectionFilter: filter,
        resetFilters: false,
      });
    }
  }

  getAllComponents() {
    this.contentBrowserFacade.isViewCreated$.pipe(first((value) => value === true)).subscribe((_) => {
      this.dataService.getAllComponents(this.filterProperties);
    });
  }

  private isProductProperty(propertyPath: PropertyPath) {
    return propertyPath.path.startsWith('product');
  }

  /**
   * Function used to create a dropdown filter
   * @param filterType The filter the dropdown filter
   * @param filterLabel The label shown above the filter
   * @param propertyName The property name added in filterProperties
   * @param filterPropertyName The property name used to filter in data service
   * @param propertyPath The property path
   * @param filterItemsAreGrouped
   * @param filteritemsGroupSortedDescending
   * @param getDataFunction
   * @param sortFunction
   * @param getGroupNameFunction
   * @param getDisplayNameFunction
   */
  createDropdownFilter(
    filterType: FilterType.CheckboxDropdown | FilterType.SearchDropdown,
    filterLabel: string,
    propertyName: string,
    filterPropertyName: string,
    propertyPath: PropertyPath,
    filterItemsAreGrouped: boolean,
    filteritemsGroupSortedDescending: boolean,
    getDataFunction: Observable<any>,
    sortFunction: (array: any[]) => any[] = (array) => array.sort(),
    getGroupNameFunction: (item: string) => string = () => undefined,
    getDisplayNameFunction: (item: string) => string = (item) => item
  ) {
    const dropdownFilter = new CbDropdownFilter(
      filterType,
      filterLabel,
      propertyPath,
      filterItemsAreGrouped,
      filteritemsGroupSortedDescending
    );
    this.subscribeDropdownFilter(
      dropdownFilter,
      getDataFunction,
      sortFunction,
      getGroupNameFunction,
      getDisplayNameFunction
    );
    if (!this.isProductProperty(propertyPath)) {
      this.filterProperties.additionalFilters.push(
        new AdditionalFilter(propertyName, filterPropertyName, propertyPath)
      );
    }

    this.filterData.dataSource.push(dropdownFilter);
  }

  private subscribeDropdownFilter(
    dropdownFilter: CbDropdownFilter,
    getDataFunction: Observable<any>,
    sortFunction: (array: any[]) => any[],
    getGroupNameFunction: (item: string) => string,
    getDisplayNameFunction: (item: string) => string
  ) {
    this.contentBrowserFacade.isViewCreated$.pipe(first((value) => value === true)).subscribe((_) => {
      getDataFunction.pipe(first()).subscribe(
        (data) =>
          (dropdownFilter.data = sortFunction([...new Set(data)]).map((item: any) => {
            return new DropdownFilterItem(
              Guid.create().toString(),
              getDisplayNameFunction(item),
              item,
              getGroupNameFunction(item)
            );
          })),
        (error) => this.contentBrowserFacade.displayError(error)
      );
    });

    this.UpdateAvailableFiltersSubject.subscribe((data) =>
      this.disableFieldsForDropdownFilter(dropdownFilter, dropdownFilter.propertyPath, data)
    );
  }

  private disableFieldsForDropdownFilter(filter: DropdownFilter, filterPropertyPath: PropertyPath, data: any) {
    if (data.selectionFilter === filter && data.resetFilters === false) {
      return;
    }
    const filterData = filter.data;
    filter.data = [];

    if (data.resetFilters === true || (data.filters.length === 1 && data.filters[0].values.length >= 2)) {
      filterData.forEach((filterItem) => (filterItem.disabled = false));
    }

    const currentFilterSelectedValues = this.selectedPropertyFilters.find(
      (filterData) => filterData.propertyPath.path === filterPropertyPath.path
    )?.values;

    const availableProperties = this.getAvailableProperties(this.selectedPropertyFilters, filterPropertyPath);
    if (currentFilterSelectedValues) {
      availableProperties.push(...currentFilterSelectedValues);
    }

    filterData.forEach(
      (filterItem) =>
        (filterItem.disabled = !availableProperties.includes(filterItem.originalName) || filterItem.disabled)
    );

    filter.data = filterData;
  }

  /**
   * Function used to create a slider filter
   * @param filterLabel The label shown above the filter
   * @param propertyName The property name added in filterProperties
   * @param filterPropertyName The property name used to filter in data service
   * @param propertyPath The property path
   * @param getDataFunction
   * @param sortFunction
   */
  createSliderFilter(
    filterLabel: string,
    propertyName: string,
    filterPropertyName: string,
    propertyPath: PropertyPath,
    getDataFunction: Observable<any>,
    sortFunction: (array: any[]) => any[] = (array) => array.sort((first, second) => Number(first) - Number(second))
  ) {
    const sliderFilter = new CbSliderFilter(filterLabel, propertyPath);

    this.subscribeSliderFilter(sliderFilter, getDataFunction, sortFunction);

    if (!this.isProductProperty(propertyPath)) {
      this.filterProperties.additionalFilters.push(
        new AdditionalFilter(propertyName, filterPropertyName, propertyPath, FilterValueType.Range)
      );
    }

    this.filterData.dataSource.push(sliderFilter);
  }

  private subscribeSliderFilter(
    sliderFilter: CbSliderFilter,
    getDataFunction: Observable<any>,
    sortFunction: (array: any[]) => any[]
  ) {
    this.contentBrowserFacade.isViewCreated$.pipe(first((value) => value === true)).subscribe((_) => {
      getDataFunction.pipe(first()).subscribe(
        (data) =>
          (sliderFilter.data = sortFunction([...new Set(data)]).map((item: any) => {
            return new SliderFilterItem(Guid.create().toString(), item);
          })),
        (error) => this.contentBrowserFacade.displayError(error)
      );
    });

    this.UpdateAvailableFiltersSubject.subscribe((data) =>
      this.changeRangeForSliderFilter(sliderFilter, sliderFilter.propertyPath, data)
    );
  }

  private changeRangeForSliderFilter(filter: CbSliderFilter, filterPropertyPath: PropertyPath, data: any) {
    if (data.selectionFilter === filter) {
      return;
    }
    const filterData = filter.data;
    filter.data = [];

    if (data.resetFilters === true) {
      filterData.forEach((filterItem) => (filterItem.disabled = false));
    }

    const availableProperties = this.getAvailableProperties(this.selectedPropertyFilters, filterPropertyPath);

    filterData.forEach(
      (filterItem) => (filterItem.disabled = !availableProperties.includes(filterItem.value) || filterItem.disabled)
    );

    filter.data = [...filterData];
  }

  private getAvailableProperties(filters: SelectedPropertyFilter[], property: PropertyPath) {
    return ContentDataService.components.items
      .filter((item) => {
        let isValid = true;
        for (const propertyFilter of filters) {
          if (propertyFilter.propertyPath.path === property.path) {
            continue;
          }
          if (!isValid) {
            break;
          }
          const itemPropertyValue = this.dataService.getProperty(item, propertyFilter.propertyPath);
          isValid =
            propertyFilter.valuesType === FilterValueType.Range
              ? Number(itemPropertyValue) >= Number(propertyFilter.values[0]) &&
                Number(itemPropertyValue) <= Number(propertyFilter.values[1])
              : propertyFilter.values.includes(itemPropertyValue);
        }
        return isValid;
      })
      .map((element) => this.dataService.getProperty(element, property));
  }
}
