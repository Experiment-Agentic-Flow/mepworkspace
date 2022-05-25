/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';
import { createHeightFilter, createVolumeSlider } from './mapper-helper';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FiltersLabelsConstants } from './filters-labels';
import {
  numericalSortingFunction,
  displayMilimetersDiameters,
  getDiameterGroupName,
  getDiameterDisplayName,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { PropertyConstants, ComponentPropertyPathConstants } from '@hcworkspace/teklamep/shared/content-service';

export class ExpansionTankMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    this.createDiametersFilter();
    this.createConnectorDiametersFilter();
    createHeightFilter(this.filterManager);
    createVolumeSlider(this.filterManager);
    this.getAllComponents(); //must be called last
  }

  public createDiametersFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.TankDiameter,
      PropertyConstants.tankDiameter,
      PropertyConstants.stabiFilterTankDiameter,
      ComponentPropertyPathConstants.tankDiameterPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.tankDiameterPath),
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

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.objectHeight,
      DetailProperties.articleNumber,
      DetailProperties.tankDiameter,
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
      DetailProperties.tankDiameter,
      DetailProperties.connectorDiameter,
      DetailProperties.volume,
    ];
    return detailsMap;
  }
}
