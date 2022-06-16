/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';
import { createLengthFilter, createHeightFilter, createWidthFilter } from './mapper-helper';
export class AirCurtainMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    createLengthFilter(this.filterManager);
    createHeightFilter(this.filterManager);
    createWidthFilter(this.filterManager);
    this.createHeatingCapacitySlider();
    this.createCoolingCapacitySlider();
    this.getAllComponents(); //must be called last
  }

  private createHeatingCapacitySlider() {
    this.filterManager.createSliderFilter(
      FiltersLabelsConstants.CoolingPowerAt25C712,
      PropertyConstants.coolingPower,
      PropertyConstants.stabiFilterCoolingPower,
      ComponentPropertyPathConstants.coolingPowerPath,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.coolingPowerPath)
    );
  }

  private createCoolingCapacitySlider() {
    this.filterManager.createSliderFilter(
      FiltersLabelsConstants.HeatingPowerAt20C7560,
      PropertyConstants.heatingPowerAt207560,
      PropertyConstants.stabiFilterHeatingPowerAt207560,
      ComponentPropertyPathConstants.heatingPoweraAt207560Path,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.heatingPoweraAt207560Path)
    );
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.lengthXWidthXHeight,
      DetailProperties.articleNumber,
      DetailProperties.coolingCapacity,
      DetailProperties.heatingCapacity,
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
      DetailProperties.maximumHeatingPower,
      DetailProperties.hydronicResistance,
      DetailProperties.maximumSoundLevel,
      DetailProperties.maximumAirVolume,
      DetailProperties.maximumMountingHeight,
    ];
    return detailsMap;
  }
}
