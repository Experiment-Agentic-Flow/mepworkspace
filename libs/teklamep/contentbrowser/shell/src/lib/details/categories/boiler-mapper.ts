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
  
  export class BoilerMapper extends DefaultMapper {
    constructor(filterManager: FilterManager) {
      super(filterManager);
    }
  
    createCategoryFilters(): void {
      super.createCategoryFilters();
      this.createHeightFilter();
      this.createCapacitySlider();
      this.createVolumeSlider();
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

    private createCapacitySlider() {
        this.filterManager.createSliderFilter(
          FiltersLabelsConstants.Capacity,
          PropertyConstants.capacity,
          PropertyConstants.stabiFilterCapacity,
          ComponentPropertyPathConstants.capacityPath,
          this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.capacityPath)
        );
      }

    private createVolumeSlider() {
      this.filterManager.createSliderFilter(
        FiltersLabelsConstants.Volume,
        PropertyConstants.volume,
        PropertyConstants.stabiFilterVolume,
        ComponentPropertyPathConstants.volumePath,
        this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.volumePath)
      );
    }
  
    getListMap(): DetailProperty[] {
      const listMap: DetailProperty[] = [
        DetailProperties.manufacturer,
        DetailProperties.productSeries,
        DetailProperties.objectHeight,
        DetailProperties.articleNumber,
        DetailProperties.volume,
        DetailProperties.capacity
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
        DetailProperties.objectHeight,
        DetailProperties.diameter,
        DetailProperties.capacity,
        DetailProperties.volume,
      ];
      return detailsMap;
    }
  }
  