/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';

export class ManifoldMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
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
