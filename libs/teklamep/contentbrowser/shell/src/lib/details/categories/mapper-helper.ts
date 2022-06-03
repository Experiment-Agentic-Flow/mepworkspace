/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  displayMilimetersDiameters,
  displayPNPressureStage,
  getDiameterDisplayName,
  getDiameterGroupName,
  numericalSortingFunction,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { FiltersLabelsConstants } from './filters-labels';

export const createDiametersFilter = (filterManager: FilterManager) => {
  filterManager.createDropdownFilter(
    FilterType.SearchDropdown,
    FiltersLabelsConstants.Diameters,
    PropertyConstants.diameter1Description,
    PropertyConstants.stabiFilterDiameter1Description,
    ComponentPropertyPathConstants.diameter1DescriptionPath,
    true,
    true,
    filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.diameter1DescriptionPath),
    numericalSortingFunction,
    getDiameterGroupName,
    getDiameterDisplayName
  );
};
export const createLengthFilter = (filterManager: FilterManager) => {
  filterManager.createDropdownFilter(
    FilterType.SearchDropdown,
    FiltersLabelsConstants.LengthLabel,
    PropertyConstants.productLength,
    PropertyConstants.stabiFilterLength,
    ComponentPropertyPathConstants.productLengthPath,
    true,
    true,
    filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.productLengthPath),
    numericalSortingFunction,
    undefined,
    displayMilimetersDiameters
  );
};
export const createHeightFilter = (filterManager: FilterManager) => {
  filterManager.createDropdownFilter(
    FilterType.SearchDropdown,
    FiltersLabelsConstants.HeightLabel,
    PropertyConstants.productHeight,
    PropertyConstants.stabiFilterHeight,
    ComponentPropertyPathConstants.productHeightPath,
    true,
    true,
    filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.productHeightPath),
    numericalSortingFunction,
    undefined,
    displayMilimetersDiameters
  );
};
export const createWidthFilter = (filterManager: FilterManager) => {
  filterManager.createDropdownFilter(
    FilterType.SearchDropdown,
    FiltersLabelsConstants.Width,
    PropertyConstants.productWidth,
    PropertyConstants.stabiFilterWidth,
    ComponentPropertyPathConstants.productWidthPath,
    true,
    true,
    filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.productWidthPath),
    numericalSortingFunction,
    undefined,
    displayMilimetersDiameters
  );
};
export const createPressureStageFilter = (filterManager: FilterManager) => {
  filterManager.createDropdownFilter(
    FilterType.SearchDropdown,
    FiltersLabelsConstants.PressureStage,
    PropertyConstants.pressureStage,
    PropertyConstants.stabiFilterPressureStage,
    ComponentPropertyPathConstants.pressureStagePath,
    true,
    true,
    filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.pressureStagePath),
    numericalSortingFunction,
    undefined,
    displayPNPressureStage
  );
};
export const createVolumeSlider = (filterManager: FilterManager) => {
  filterManager.createSliderFilter(
    FiltersLabelsConstants.Volume,
    PropertyConstants.volume,
    PropertyConstants.stabiFilterVolume,
    ComponentPropertyPathConstants.volumePath,
    filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.volumePath)
  );
};
export const createPowerSlider = (filterManager: FilterManager) => {
  filterManager.createSliderFilter(
    FiltersLabelsConstants.Power,
    PropertyConstants.power,
    PropertyConstants.stabiFilterPower,
    ComponentPropertyPathConstants.powerPath,
    filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.powerPath)
  );
};
