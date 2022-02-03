/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';

export class FloorFCUMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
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
      DetailProperties.articleNumber,
      DetailProperties.gtin,
      DetailProperties.etim,
      DetailProperties.objectLength,
      DetailProperties.objectWidth,
      DetailProperties.objectHeight,
      DetailProperties.diameter,
      DetailProperties.coolingPowerAt20C712,
      DetailProperties.heatingPowerAt20C7560,
      DetailProperties.heatingPowerAt20C9070,
      DetailProperties.hydronicResistance,
      DetailProperties.soundPressureLevelMedium,
      DetailProperties.suitableForCooling,
      DetailProperties.suitableForHeating,
      DetailProperties.perceivedMedium,
      DetailProperties.airVolumeHigh,
      DetailProperties.airVolumeLow,
      DetailProperties.airVolumeMedium,
      DetailProperties.connectionVoltage,
      DetailProperties.electricalPowerConsumption
    ];
    return detailsMap;
  }
}
