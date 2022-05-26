/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';
import { createLengthFilter, createHeightFilter, createWidthFilter, createPowerSlider } from './mapper-helper';

export class HeatExchangerMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    createLengthFilter(this.filterManager);
    createHeightFilter(this.filterManager);
    createWidthFilter(this.filterManager);
    createPowerSlider(this.filterManager);
    this.getAllComponents(); //must be called last
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.lengthXWidthXHeight,
      DetailProperties.articleNumber,
      DetailProperties.numberOfPlates,
      DetailProperties.power,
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
      DetailProperties.numberOfPlates,
      DetailProperties.power,
      DetailProperties.pressureStage,
      DetailProperties.mdpAt20C,
      DetailProperties.maximumSupplyTemperature,
      DetailProperties.maximumOperatingPressure,
    ];
    return detailsMap;
  }
}
