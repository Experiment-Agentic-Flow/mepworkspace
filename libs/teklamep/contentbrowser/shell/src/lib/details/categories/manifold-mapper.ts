/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  numericalSortingFunction,
  displayDnDiameters,
  displayInchesDiameters,
  displayMilimetersDiameters,
  inchesDataBaseExtension,
  dnUnit,
  inchUnit,
  mmUnit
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
    super.createCategoryFilters();
    this.createNrOfOutletsFilter();
    this.createMainDiameterFilter();
    this.createOutletDiameterFilter();
  }

  private createNrOfOutletsFilter() {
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
      this.getMainDiameterGroupName,
      this.getMainDiameterDisplayName
    );
  }
  private getMainDiameterGroupName(itemName: string) {
    return itemName.includes(dnUnit) ? dnUnit : itemName.includes(inchesDataBaseExtension) ? inchUnit : mmUnit;
  }
  private getMainDiameterDisplayName(itemName: string) {
    return itemName.includes(dnUnit)
      ? displayDnDiameters(itemName)
      : itemName.includes(inchesDataBaseExtension)
      ? displayInchesDiameters(itemName)
      : displayMilimetersDiameters(itemName);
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
      this.getOutletDiameterGroupName,
      this.getOutletDiameterDisplayName
    );
  }
  private getOutletDiameterGroupName(itemName: string) {
    return itemName.includes(dnUnit) ? dnUnit : itemName.includes(inchesDataBaseExtension) ? inchUnit : mmUnit;
  }

  private getOutletDiameterDisplayName(itemName: string) {
    return itemName.includes(dnUnit)
      ? displayDnDiameters(itemName)
      : itemName.includes(inchesDataBaseExtension)
      ? displayInchesDiameters(itemName)
      : displayMilimetersDiameters(itemName);
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.lengthXHeight,
      DetailProperties.numberOfOutlets,
      DetailProperties.mainDiameter,
      DetailProperties.outletDiameter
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
      DetailProperties.maximumOperatingPressure
    ];
    return detailsMap;
  }
}
