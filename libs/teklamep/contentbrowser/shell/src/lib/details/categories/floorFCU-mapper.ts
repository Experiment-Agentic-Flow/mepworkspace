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

export class FloorFCUMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    createLengthFilter(this.filterManager);
    createHeightFilter(this.filterManager);
    createWidthFilter(this.filterManager);
    this.createCoolingPowerAt25C712Slider();
    this.createHeatingPowerAt20C7560MediumSlider();
    this.getAllComponents(); //must be called last
  }

  private createCoolingPowerAt25C712Slider() {
    this.filterManager.createSliderFilter(
      FiltersLabelsConstants.CoolingPowerAt25C712,
      PropertyConstants.coolingPower,
      PropertyConstants.stabiFilterCoolingPower,
      ComponentPropertyPathConstants.coolingPowerPath,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.coolingPowerPath)
    );
  }

  private createHeatingPowerAt20C7560MediumSlider() {
    this.filterManager.createSliderFilter(
      FiltersLabelsConstants.HeatingPowerAt20C9070,
      PropertyConstants.heatingPowerAt209070,
      PropertyConstants.stabiFilterHeatingPowerAt209070,
      ComponentPropertyPathConstants.heatingPoweraAt209070Path,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.heatingPoweraAt209070Path)
    );
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.lengthXWidthXHeight,
      DetailProperties.articleNumber,
      DetailProperties.coolingPowerAt25C712,
      DetailProperties.heatingPowerAt20C9070,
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
      DetailProperties.objectLength,
      DetailProperties.objectWidth,
      DetailProperties.objectHeight,
      DetailProperties.diameter,
      DetailProperties.coolingPowerAt25C712,
      DetailProperties.heatingPowerAt20C7560,
      DetailProperties.heatingPowerAt20C9070,
      DetailProperties.hydronicResistance,
      DetailProperties.soundPressureLevelMedium,
      DetailProperties.suitableForCooling,
      DetailProperties.suitableForHeating,
      DetailProperties.airVolumeHigh,
      DetailProperties.airVolumeLow,
      DetailProperties.airVolumeMedium,
    ];
    return detailsMap;
  }
}
