/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, OnInit, PipeTransform } from '@angular/core';
import { select, Store } from '@ngrx/store';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { ScrollBarResult } from '@hcworkspace/teklamep/shared/entity-list';
import * as fromSharedState from '@hcworkspace/teklamep/shared/state';
import * as mapper from './entity-mapper';
import * as errorUtil from '@hcworkspace/teklamep/shared/utils/error-config';
import { Observable, Subject } from 'rxjs';
import {
  AdditionalFilter,
  ContentbrowserPropertiesPipe,
  ContentDataService,
  displayDnDiameters,
  displayInchesDiameters,
  displayMilimetersDiameters,
  inchesDataBaseExtension,
  sortAlphabeticallyWithNumbersFunction,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { DropdownFilter, DropdownFilterItem, FilterData, FilterType } from '@hcworkspace/teklamep/shared/filters';
import { ContentBrowserFacade } from '../+state/content-browser.facade';
import { FilterProperties } from '@hcworkspace/teklamep/contentbrowser/util';
import { Guid } from 'guid-typescript';
import { first } from 'rxjs/operators';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { diametersSortingFunction, mmUnit, dnUnit, inchUnit } from '@hcworkspace/teklamep/contentbrowser/util';
import { SelectedPropertyFilter } from '../models/selected-property-filter';
@Component({
  selector: 'mep-details',
  templateUrl: './details.component.html',
  styleUrls: ['./details.component.scss'],
})
export class DetailsComponent implements OnInit {
  UpdateAvailableFiltersSubject = new Subject<any>();
  selectedPropertyFilters: SelectedPropertyFilter[] = [];
  resetEntityListSubject = new Subject<any>();

  currentError: any;

  filterProperties: FilterProperties;
  currentIndex = 1;
  pageSize = 11;

  product: any = undefined;

  showDetailProperties: DetailProperty[] = [];
  showListProperties: DetailProperty[] = [];

  disabledFilters = false;
  resetFiltersSubject = new Subject<any>();
  filterData = new FilterData();
  representationFiles: { trimbimUrl: string; image: string } = { image: undefined, trimbimUrl: undefined };
  contentbrowserPropertiesPipe: PipeTransform;

  constructor(
    private readonly errorStore: Store<fromSharedState.ErrorState>,
    private contentBrowserFacade: ContentBrowserFacade,
    private readonly dataService: ContentDataService
  ) {
    this.contentbrowserPropertiesPipe = new ContentbrowserPropertiesPipe(dataService);
  }

  ngOnInit() {
    ContentDataService.components.haveloaded = false;
    this.setError();
    this.setFilters();
    this.initializeFilters();
    this.setShowListProperties();
  }

  initializeFilters() {
    if (!this.filterProperties) {
      return;
    }
    this.filterData.dataSource = [];
    if (this.filterProperties.manufacturers && !this.filterProperties.manufacturers.length) {
      const manufacturersDropdownFilter = this.createDropdownFilter(
        FilterType.CheckboxDropdown,
        'Manufacturers',
        this.dataService.getAllManufacturersForFilters(this.filterProperties),
        ComponentPropertyPathConstants.ManufacturerNamePath,
        false
      );

      this.filterData.dataSource.push(manufacturersDropdownFilter);
    }
    const productSeriesDropdownFilter = this.createDropdownFilter(
      FilterType.SearchDropdown,
      'Product Series',
      this.dataService.getAllProductSeries(this.filterProperties),
      ComponentPropertyPathConstants.productSeriesPath,
      true,
      false,
      sortAlphabeticallyWithNumbersFunction
    );
    this.filterProperties.additionalFilters.push(
      new AdditionalFilter(PropertyConstants.productSeries, ComponentPropertyPathConstants.productSeriesPath, true)
    );

    const diametersDropdownFilter = this.createDropdownFilter(
      FilterType.SearchDropdown,
      'Diameters',
      this.dataService.getAllDiameters(this.filterProperties),
      ComponentPropertyPathConstants.diameter1DescriptionPath,
      true,
      true,
      diametersSortingFunction,
      (item) => (item.includes(dnUnit) ? dnUnit : item.includes(inchesDataBaseExtension) ? inchUnit : mmUnit),
      (item) =>
        item.includes(dnUnit)
          ? displayDnDiameters(item)
          : item.includes(inchesDataBaseExtension)
          ? displayInchesDiameters(item)
          : displayMilimetersDiameters(item)
    );
    this.filterProperties.additionalFilters.push(
      new AdditionalFilter(
        PropertyConstants.diameter1Description,
        ComponentPropertyPathConstants.diameter1DescriptionPath,
        true
      )
    );

    this.filterData.dataSource.push(productSeriesDropdownFilter);
    this.filterData.dataSource.push(diametersDropdownFilter);
    this.filterData = { ...this.filterData };
  }

  private setShowListProperties() {
    if (this.filterProperties?.productType.toLocaleUpperCase().includes('VALVE')) {
      this.showListProperties = mapper.valvesListMap;
    } else {
      this.showListProperties = mapper.pumpsListMap;
    }
  }

  /**
   * Sets error
   */
  private setError() {
    this.errorStore.pipe(select(fromSharedState.getError)).subscribe((error) => {
      if (error) {
        this.currentError = error;
        this.disableUiInteractions();
      }
    });
  }

  private setFilters() {
    this.contentBrowserFacade.filterProperties$.subscribe((filters) => {
      this.filterProperties = filters;
      this.resetEntityList();
    });
  }

  private mapEntity(category: string) {
    switch (true) {
      case category.toLocaleUpperCase().includes('VALVE'):
        {
          this.showDetailProperties = mapper.valvesDetailsMap;
        }
        break;
      case category.toLocaleUpperCase().includes('PUMP'):
        {
          this.showDetailProperties = mapper.pumpsDetailsMap;
        }
        break;
    }
  }

  loadCallback = async (): Promise<ScrollBarResult> => {
    if (this.currentError) {
      return;
    }
    let result = null;
    await this.dataService
      .getPaginatedDataByFilters(this.filterProperties, this.currentIndex, this.pageSize)
      .then((res) => (result = res))
      .catch((error) => this.contentBrowserFacade.displayError(error));

    if (result === null) {
      return;
    }

    this.contentBrowserFacade.displayWarning(
      result.data && !result.data.length && this.currentIndex === 1 ? errorUtil.noDataWarning : undefined
    );

    this.currentIndex++;
    const entities = JSON.stringify(result.usedFilters) === JSON.stringify(this.filterProperties) ? result.data : null;

    return { entitiesResulted: entities, isNextPage: true };
  };

  selectEntity(entity: any) {
    this.product = entity;
    if (entity) {
      if (entity.image || entity.trimbimUrl) {
        this.representationFiles = {
          trimbimUrl: entity.trimbimUrl ? entity.trimbimUrl : undefined,
          image: entity.image ? entity.image : undefined,
        };
      } else {
        const stabiContributors = this.dataService.getStabiContributors(this.product);
        const fileIds = stabiContributors.files.map((item) => item.fileId);
        if (fileIds.length) {
          this.dataService
            .getComponentFiles(fileIds)
            .pipe(first())
            .subscribe((file) => {
              if (file.items && fileIds.includes(file.items[0].identifier)) {
                this.dataService.setImageAndTrimbim(file, this.product);
                this.representationFiles = {
                  trimbimUrl: this.product.trimbimUrl,
                  image: this.product.image,
                };
              }
            });
        }
      }

      this.mapEntity(entity.product.type);
    }

    this.contentBrowserFacade.changeSelectedEntity(this.product);
  }

  disableUiInteractions() {
    this.resetEntityList();
  }

  resetEntityList() {
    this.currentIndex = 1;
    this.product = undefined;
    this.resetEntityListSubject.next();
  }

  updateFilters(event: { selection: any | any[]; filter: any }) {
    const selection = !event.selection
      ? undefined
      : Array.isArray(event.selection)
      ? event.selection.map((item) => item.originalName)
      : event.selection.originalName;
    const filter = event.filter;
    switch (true) {
      case this.filterData.dataSource.find((item) => item.label === 'Manufacturers') === filter:
        {
          this.filterProperties.manufacturers = selection;
          if (ContentDataService.components.haveloaded) {
            this.updateAvailableFilterData(
              ComponentPropertyPathConstants.ManufacturerNamePath,
              false,
              selection,
              filter
            );
          }
        }
        break;
      case this.filterData.dataSource.find((item) => item.label === 'Product Series') === filter:
        {
          this.filterProperties.additionalFilters.find(
            (filter) => filter.name === PropertyConstants.productSeries
          ).value = selection;
          if (ContentDataService.components.haveloaded) {
            this.updateAvailableFilterData(ComponentPropertyPathConstants.productSeriesPath, true, selection, filter);
          }
        }
        break;
      case this.filterData.dataSource.find((item) => item.label === 'Diameters') === filter:
        {
          this.filterProperties.additionalFilters.find(
            (filter) => filter.name === PropertyConstants.diameter1Description
          ).value = selection;
          if (ContentDataService.components.haveloaded) {
            this.updateAvailableFilterData(
              ComponentPropertyPathConstants.diameter1DescriptionPath,
              true,
              selection,
              filter
            );
          }
        }
        break;
    }
    this.contentBrowserFacade.updateFilters(this.filterProperties);
  }

  private updateAvailableFilterData(propertyPath: string, isStabiProperty: boolean, selection: any, filter: any) {
    const existingFilter = this.selectedPropertyFilters.find((item) => item.propertyPath === propertyPath);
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
      const propertyFilter = {
        propertyPath,
        isStabiProperty,
        values: Array.isArray(selection) ? selection : [selection],
      };

      this.selectedPropertyFilters.push(propertyFilter);

      this.UpdateAvailableFiltersSubject.next({
        filters: [propertyFilter],
        selectionFilter: filter,
        resetFilters: false,
      });
    }
  }

  private createDropdownFilter(
    filterType: FilterType,
    filterLabel: string,
    getDataFunction: Observable<any>,
    filterPropertyPath: string,
    isfilterPropertyStabi: boolean,
    itemsAreGrouped: boolean = false,
    sortFunction: (array: any[]) => any[] = (array) => array.sort(),
    getGroupNameFunction: (item: string) => string = () => undefined,
    getDisplayNameFunction: (item: string) => string = (item) => item
  ): DropdownFilter {
    const dropdownFilter = new DropdownFilter();
    dropdownFilter.filterType = filterType;
    dropdownFilter.label = filterLabel;
    dropdownFilter.isGrouped = itemsAreGrouped;
    dropdownFilter.sortGroupsDescending = true;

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

    this.UpdateAvailableFiltersSubject.subscribe((data) =>
      this.filterDisabledFields(dropdownFilter, filterPropertyPath, isfilterPropertyStabi, data)
    );

    return dropdownFilter;
  }

  private filterDisabledFields(
    filter: DropdownFilter,
    filterPropertyPath: string,
    isfilterPropertyStabi: boolean,
    data: any
  ) {
    if (data.selectionFilter === filter && data.resetFilters === false) {
      return;
    }

    if (data.resetFilters === true || (data.filters.length === 1 && data.filters[0].values.length >= 2)) {
      filter.data.forEach((filterItem) => (filterItem.disabled = false));
    }

    const currentFilterSelectedValues = this.selectedPropertyFilters.find(
      (filterData) => filterData.propertyPath === filterPropertyPath
    )?.values;

    const availableProperties = this.getAvailableProperties(data.filters, filterPropertyPath, isfilterPropertyStabi);
    if (currentFilterSelectedValues) {
      availableProperties.push(...currentFilterSelectedValues);
    }

    filter.data.forEach(
      (filterItem) =>
        (filterItem.disabled = !availableProperties.includes(filterItem.originalName) || filterItem.disabled)
    );
  }

  private getAvailableProperties(
    filters: { propertyPath: string; isStabiProperty: boolean; values: string[] }[],
    property: string,
    isStabiProperty: boolean
  ) {
    return ContentDataService.components.items
      .filter((item) => {
        let isValid = true;
        for (const propertyFilter of filters) {
          if (propertyFilter.propertyPath === property) {
            continue;
          }
          if (!isValid) {
            break;
          }
          isValid = propertyFilter.values.includes(
            this.dataService.getProperty(item, propertyFilter.propertyPath, propertyFilter.isStabiProperty)
          );
        }
        return isValid;
      })
      .map((element) => this.dataService.getProperty(element, property, isStabiProperty));
  }
}
