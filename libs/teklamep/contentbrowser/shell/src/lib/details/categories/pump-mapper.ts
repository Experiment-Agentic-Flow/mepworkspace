/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import {
  numericalSortingFunction,
  displayDnDiameters,
  displayInchesDiameters,
  displayMilimetersDiameters,
  displayPNPressureStage,
  inchesDataBaseExtension,
  dnUnit,
  inchUnit,
  mmUnit,
} from '@hcworkspace/teklamep/contentbrowser/util';
import {
  ComponentPropertyPathConstants,
  PropertyConstants,
  PropertyPath
} from '@hcworkspace/teklamep/shared/content-service';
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
    this.createPressureStageFilter();
    this.createDischargeHeadSlider();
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
      this.getPressureStageDisplayName
    );
  }

  private getPressureStageDisplayName(itemName: string) {
    return displayPNPressureStage(itemName);
  }

  private createDischargeHeadSlider() {
    let propertyPath: PropertyPath;
    let filterPropertyName: string;

    if (this.filterManager.filterProperties.productType.includes('Centrifugal')) {
      filterPropertyName = PropertyConstants.stabiFilterDischargeHeadAtNominalFlowRate;
      propertyPath = ComponentPropertyPathConstants.dischargeHeadAtNominalFlowRatePath;
    } else {
      filterPropertyName = PropertyConstants.stabiFilterDischargeHead;
      propertyPath = ComponentPropertyPathConstants.dischargeHeadPath;
    }

    this.filterManager.createSliderFilter(
      FiltersLabelsConstants.DischargeHead,
      PropertyConstants.dischargeHead,
      filterPropertyName,
      propertyPath,
      this.filterManager.dataService.getAllPropertyValues(propertyPath)
    );
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.specification,
      DetailProperties.articleNumber,
      DetailProperties.diameter,
      DetailProperties.dischargeHead,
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
      DetailProperties.incomingDiameter,
      DetailProperties.outgoingDiameter,
      DetailProperties.portToPort,
      DetailProperties.connectionType,
      DetailProperties.pressureStage,
      DetailProperties.nominalVolumeFlowRate,
      DetailProperties.dischargeHeadAtNominalFlowRate,
      DetailProperties.temperatureRange,
      DetailProperties.motorPower,
    ];
    return detailsMap;
  }
}
