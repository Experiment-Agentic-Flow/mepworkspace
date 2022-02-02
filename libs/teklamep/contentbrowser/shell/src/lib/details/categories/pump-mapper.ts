/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  diametersSortingFunction,
  displayDnDiameters,
  displayInchesDiameters,
  displayMilimetersDiameters,
  dnUnit,
  inchesDataBaseExtension,
  inchUnit,
  mmUnit,
} from '@hcworkspace/teklamep/contentbrowser/util';
import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterType } from '@hcworkspace/teklamep/shared/filters';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperties } from './properties/detail-properties';

export class PumpMapper extends DefaultMapper {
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
      this.filterManager.dataService.getAllPropertyValues(
        this.filterManager.filterProperties,
        ComponentPropertyPathConstants.diameter1DescriptionPath
      ),
      diametersSortingFunction,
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
      DetailProperties.dischargeHead
    ];
    return listMap;
  }

  getDetailsMap(): DetailProperty[] {
    const detailsMap: DetailProperty[] = [
      DetailProperties.category,
      DetailProperties.manufacturer,
      DetailProperties.specification,
      DetailProperties.type,
      DetailProperties.gtin,
      DetailProperties.etim,
      DetailProperties.incomingDiameter,
      DetailProperties.outgoingDiameter,
      DetailProperties.portToPort,
      DetailProperties.connectionType,
      DetailProperties.pressureStage,
      DetailProperties.nominalVolumeFlowRate,
      DetailProperties.dischargeHeadAtNominalFlowRate,
      DetailProperties.temperatureRange,
      DetailProperties.mdpAt,
      DetailProperties.motorPower
    ];
    return detailsMap;
  }
}
