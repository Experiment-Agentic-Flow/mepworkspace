/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { numericalSortingFunction, displayMilimetersDiameters } from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';

export class FloorFCUMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    this.createLengthFilter();
    this.createHeightFilter();
    this.createWidthFilter();
    this.createCoolingPowerAt25C712Slider();
    this.createHeatingPowerAt20C7560MediumSlider();
    this.getAllComponents(); //must be called last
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
