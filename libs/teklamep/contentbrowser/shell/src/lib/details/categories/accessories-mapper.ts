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
import { PropertyConstants, ComponentPropertyPathConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';

export class AccessoriesMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    super.createCategoryFilters();
    this.createDiametersFilter();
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
      this.getDiameterGroupName,
      this.getDiameterDisplayName
    );
  }

  private getDiameterGroupName(itemName: string) {
    return itemName.includes(dnUnit) ? dnUnit : itemName.includes(inchesDataBaseExtension) ? inchUnit : mmUnit;
  }

  private getDiameterDisplayName(itemName: string) {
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
      DetailProperties.specification,
      DetailProperties.articleNumber,
      DetailProperties.diameter,
      DetailProperties.pressureStage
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
      DetailProperties.connectionType,
      DetailProperties.pressureStage,
      DetailProperties.maximumMediumTemperature,
    ];
    return detailsMap;
  }
}
