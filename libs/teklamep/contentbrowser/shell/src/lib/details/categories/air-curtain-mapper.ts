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

export class AirCurtainMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    super.createCategoryFilters();
    this.createLengthFilter();
    this.createHeightFilter();
    this.createWidthFilter();
    this.createHeatingCapacitySlider();
    this.createCoolingCapacitySlider();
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
      this.getWidthDisplayName
    );
  }

  private getWidthDisplayName(itemName: string) {
    return displayMilimetersDiameters(itemName);
  }

  private createHeatingCapacitySlider() {
    this.filterManager.createSliderFilter(
      FiltersLabelsConstants.CoolingPowerAt20C712,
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
      DetailProperties.heatingCapacity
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
