/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  numericalSortingFunction,
  sortAlphabeticallyWithNumbersFunction,
  displayPNPressureStage,
  getDiameterDisplayName,
  getDiameterGroupName,
  getLowerCaseDisplayName,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperties } from './properties/detail-properties';

export class ValveMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    this.createSubcategoryFilter();
    this.createDiametersFilter();
    this.createPressureStageFilter();
    this.getAllComponents(); //must be called last
  }

  private createDiametersFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.Diameters,
      PropertyConstants.diameter1Description,
      PropertyConstants.stabiFilterDiameter1Description,
      ComponentPropertyPathConstants.diameter1DescriptionPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.diameter1DescriptionPath),
      numericalSortingFunction,
      getDiameterGroupName,
      getDiameterDisplayName
    );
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
      sortAlphabeticallyWithNumbersFunction,
      undefined,
      getLowerCaseDisplayName
    );
  }

  private createPressureStageFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.PressureStage,
      PropertyConstants.pressureStage,
      PropertyConstants.stabiFilterPressureStage,
      ComponentPropertyPathConstants.pressureStagePath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.pressureStagePath),
      numericalSortingFunction,
      undefined,
      displayPNPressureStage
    );
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.specification,
      DetailProperties.articleNumber,
      DetailProperties.diameter,
      DetailProperties.pressureStage,
    ];
    return listMap;
  }

  getDetailsMap(): DetailProperty[] {
    const detailsMap: DetailProperty[] = [
      DetailProperties.category,
      DetailProperties.manufacturer,
      DetailProperties.specification,
      DetailProperties.type,
      DetailProperties.articleNumber,
      DetailProperties.gtin,
      DetailProperties.etim,
      DetailProperties.diameter,
      DetailProperties.portToPort,
      DetailProperties.connectionType,
      DetailProperties.pressureStage,
      DetailProperties.temperatureRange,
      DetailProperties.mdpAt,
    ];
    return detailsMap;
  }
}
