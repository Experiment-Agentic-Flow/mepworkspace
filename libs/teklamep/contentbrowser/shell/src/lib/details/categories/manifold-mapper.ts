/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  numericalSortingFunction,
  getDiameterDisplayName,
  getDiameterGroupName,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';

export class ManifoldMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    this.createNumberOfOutletsFilter();
    this.createMainDiameterFilter();
    this.createOutletDiameterFilter();
    this.getAllComponents(); //must be called last
  }

  private createNumberOfOutletsFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.NrOfOutlets,
      PropertyConstants.numberOfOutlets,
      PropertyConstants.stabiFilterNrOfOutlets,
      ComponentPropertyPathConstants.nrOfOutletsPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.nrOfOutletsPath),
      numericalSortingFunction
    );
  }

  private createMainDiameterFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.MainDiameter,
      PropertyConstants.mainDiameter,
      PropertyConstants.stabiFilterMainDiameter,
      ComponentPropertyPathConstants.mainDiameterPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.mainDiameterPath),
      numericalSortingFunction,
      getDiameterGroupName,
      getDiameterDisplayName
    );
  }

  private createOutletDiameterFilter() {
    this.filterManager.createDropdownFilter(
      FilterType.SearchDropdown,
      FiltersLabelsConstants.OutletDiameter,
      PropertyConstants.outletDiameter,
      PropertyConstants.stabiFilterOutletDiameter,
      ComponentPropertyPathConstants.outletDiameterPath,
      true,
      true,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.outletDiameterPath),
      numericalSortingFunction,
      getDiameterGroupName,
      getDiameterDisplayName
    );
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.lengthXHeight,
      DetailProperties.numberOfOutlets,
      DetailProperties.mainDiameter,
      DetailProperties.outletDiameter,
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
      DetailProperties.objectHeight,
      DetailProperties.mainDiameter,
      DetailProperties.outletDiameter,
      DetailProperties.numberOfOutlets,
      DetailProperties.maximumOperatingPressure,
    ];
    return detailsMap;
  }
}
