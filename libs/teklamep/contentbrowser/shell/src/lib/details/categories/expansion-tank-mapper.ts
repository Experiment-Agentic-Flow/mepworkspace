/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';

export class ExpansionTankMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.objectHeight,
      DetailProperties.articleNumber,
      DetailProperties.tankDiameter,
      DetailProperties.volume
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
      DetailProperties.diameter,
      DetailProperties.volume,
      DetailProperties.maximumOperatingPressure,
      DetailProperties.finalOperatingPressure,
      DetailProperties.finalPressure,
      DetailProperties.prePressure,
      DetailProperties.maxMediumTemperature,
      DetailProperties.connectionVoltage
    ];
    return detailsMap;
  }
}
