/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
    numericalSortingFunction,
    displayMilimetersDiameters,
  } from '@hcworkspace/teklamep/contentbrowser/util';
  import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
  import { FilterType } from '@hcworkspace/teklamep/shared/filters';
  import { FiltersLabelsConstants } from './filters-labels';
  import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
  import { FilterManager } from '../filter-manager';
  import { DefaultMapper } from './default-mapper';
  import { DetailProperties } from './properties/detail-properties';
  
  export class ChillerMapper extends DefaultMapper {
    constructor(filterManager: FilterManager) {
      super(filterManager);
    }
  
    createCategoryFilters(): void {
      super.createCategoryFilters();
      this.createHeightFilter();
      this.createWidthFilter();
      this.createLengthFilter();
      this.createMaximumCoolingPowerSlider();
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
        displayMilimetersDiameters
      );
    }

    private createWidthFilter() {
      this.filterManager.createDropdownFilter(
        FilterType.SearchDropdown,
        FiltersLabelsConstants.Width,
        PropertyConstants.productWidth,
        PropertyConstants.stabiFilterWidth,
        ComponentPropertyPathConstants.productWidthPath,
        true,
        true,
        this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.productWidthPath),
        numericalSortingFunction,
        undefined,
        displayMilimetersDiameters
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
        displayMilimetersDiameters
      );
    }

    private createMaximumCoolingPowerSlider() {
      this.filterManager.createSliderFilter(
        FiltersLabelsConstants.MaximumCoolingPower,
        PropertyConstants.maximumCoolingPower,
        PropertyConstants.stabiFilterMaximumCoolingPower,
        ComponentPropertyPathConstants.maximumCoolingPowerPath,
        this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.maximumCoolingPowerPath)
      );
    }
  
    getListMap(): DetailProperty[] {
      const listMap: DetailProperty[] = [
        DetailProperties.manufacturer,
        DetailProperties.productSeries,
        DetailProperties.lengthXWidthXHeight,
        DetailProperties.articleNumber,
        DetailProperties.maximumCoolingPower,
        DetailProperties.diameter
      ];
      return listMap;
    }
  
    getDetailsMap(): DetailProperty[] {
      const detailsMap: DetailProperty[] = [
        DetailProperties.category,
        DetailProperties.manufacturer,
        DetailProperties.productSeries,
        DetailProperties.outletPattern,
        DetailProperties.articleNumber,
        DetailProperties.gtin,
        DetailProperties.etim,
        DetailProperties.objectLength,
        DetailProperties.objectWidth,
        DetailProperties.objectHeight,
        DetailProperties.diameter,
        DetailProperties.maximumCoolingPower,
        DetailProperties.hydronicResistance,
      ];
      return detailsMap;
    }
  }
  