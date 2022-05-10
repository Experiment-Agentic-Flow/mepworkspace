/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  numericalSortingFunction,
  displayMilimetersDiameters,
  getDiameterGroupName,
  getDiameterDisplayName,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';

export class ExpansionTankMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    this.createDiametersFilter();
    this.createConnectorDiametersFilter();
    this.createHeightFilter();
    this.createVolumeSlider();
    this.getAllComponents(); //must be called last
  }

  public createDiametersFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.EquipmentDiameter,
      PropertyConstants.equipmentDiameter,
      PropertyConstants.stabiFilterEquipmentDiameter,
      ComponentPropertyPathConstants.equipmentDiameterPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.equipmentDiameterPath),
      numericalSortingFunction,
      undefined,
      displayMilimetersDiameters
    );
  }

  public createConnectorDiametersFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.ConnectorDiameter,
      PropertyConstants.connectorDiameter,
      PropertyConstants.stabiFilterConnectorDiameter,
      ComponentPropertyPathConstants.conectorDiameterPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.conectorDiameterPath),
      numericalSortingFunction,
      getDiameterGroupName,
      getDiameterDisplayName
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
      DetailProperties.equipmentDiameter,
      DetailProperties.volume,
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
      DetailProperties.objectHeight,
      DetailProperties.equipmentDiameter,
      DetailProperties.connectorDiameter,
      DetailProperties.volume,
    ];
    return detailsMap;
  }
}
