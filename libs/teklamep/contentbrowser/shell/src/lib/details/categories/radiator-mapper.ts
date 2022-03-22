/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  numericalSortingFunction,
  sortAlphabeticallyWithNumbersFunction,
  displayMilimetersDiameters
} from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';

export class RadiatorMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    super.createCategoryFilters();
    this.createSubcategoryFilter();
    this.createTypeFilter();
    this.createLengthFilter();
    this.createHeightFilter();
    this.createHeatingPowerAt20C7565Slider();
  }

  private createSubcategoryFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.Subcategory,
      PropertyConstants.subcategory,
      PropertyConstants.stabiFilterSubcategory,
      ComponentPropertyPathConstants.subcategoryPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.subcategoryPath),
      sortAlphabeticallyWithNumbersFunction
    );
  }

  private createTypeFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.Type,
      PropertyConstants.type,
      PropertyConstants.stabiFilterType,
      ComponentPropertyPathConstants.typePath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.typePath),
      sortAlphabeticallyWithNumbersFunction
    );
  }

  private createLengthFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.LengthLabel,
      PropertyConstants.productLength,
      PropertyConstants.stabiFilterLength,
      ComponentPropertyPathConstants.productLengthPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.productLengthPath),
      numericalSortingFunction,
      undefined,
      this.getLengthDisplayName
    );
  }

  private getLengthDisplayName(itemName: string) {
    return displayMilimetersDiameters(itemName);
  }

  private createHeightFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.HeightLabel,
      PropertyConstants.productHeight,
      PropertyConstants.stabiFilterHeight,
      ComponentPropertyPathConstants.productHeightPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.productHeightPath),
      numericalSortingFunction,
      undefined,
      this.getHeightDisplayName
    );
  }

  private getHeightDisplayName(itemName: string) {
    return displayMilimetersDiameters(itemName);
  }

  private createHeatingPowerAt20C7565Slider() {
    this.filterManager.createSliderFilter(
      FiltersLabelsConstants.HeatingPowerAt20,
      PropertyConstants.heatingPowerAt20,
      PropertyConstants.stabiFilterHeatingPowerAt20,
      ComponentPropertyPathConstants.heatingPowerAt20Path,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.heatingPowerAt20Path),
      numericalSortingFunction
    );
  }
  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.lengthXHeight,
      DetailProperties.subcategory,
      DetailProperties.type,
      DetailProperties.heatingPowerAt20C7565,
    ];
    return listMap;
  }

  getDetailsMap(): DetailProperty[] {
    const detailsMap: DetailProperty[] = [
      DetailProperties.category,
      DetailProperties.manufacturer,
      DetailProperties.subcategory,
      DetailProperties.productSeries,
      DetailProperties.type,
      DetailProperties.articleNumber,
      DetailProperties.gtin,
      DetailProperties.etim,
      DetailProperties.objectLength,
      DetailProperties.objectHeight,
      DetailProperties.diameter,
      DetailProperties.heatingPowerAt20C,
      DetailProperties.maximumOperatingPressure,
      DetailProperties.nExponent
    ];
    return detailsMap;
  }
}
