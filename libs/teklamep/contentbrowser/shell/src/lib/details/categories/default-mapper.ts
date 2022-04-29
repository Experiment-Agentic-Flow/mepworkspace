/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { sortAlphabeticallyWithNumbersFunction } from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { ICategoryMapper } from './category-mapper-interface';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperties } from './properties/detail-properties';

export class DefaultMapper implements ICategoryMapper {
  protected readonly filterManager: FilterManager;

  constructor(filterManager: FilterManager) {
    this.filterManager = filterManager;
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    this.getAllComponents(); //must be called last
  }

  protected createDefaultFilters(): void {
    if (
      this.filterManager.filterProperties.manufacturers &&
      !this.filterManager.filterProperties.manufacturers.length
    ) {
      this.createManufacturersFilter();
    }
    this.createProductSeriesFilter();
  }

  protected getAllComponents(): void {
    this.filterManager.getAllComponents();
  }

  protected createManufacturersFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.CheckboxDropdown,
      FiltersLabelsConstants.Manufacturers,
      PropertyConstants.ManufacturerName,
      PropertyConstants.ManufacturerName,
      ComponentPropertyPathConstants.ManufacturerNamePath,
      false,
      false,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.ManufacturerNamePath)
    );
  }

  protected createProductSeriesFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.ProductSeries,
      PropertyConstants.productSeries,
      PropertyConstants.stabiFilterProductSeries,
      ComponentPropertyPathConstants.productSeriesPath,
      false,
      false,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.productSeriesPath),
      sortAlphabeticallyWithNumbersFunction
    );
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.diameter,
      DetailProperties.articleNumber,
      DetailProperties.type,
      DetailProperties.gtin,
    ];
    return listMap;
  }

  getDetailsMap(): DetailProperty[] {
    const detailsMap: DetailProperty[] = [
      DetailProperties.category,
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.articleNumber,
      DetailProperties.gtin,
      DetailProperties.etim,
      DetailProperties.diameter,
    ];
    return detailsMap;
  }
}
