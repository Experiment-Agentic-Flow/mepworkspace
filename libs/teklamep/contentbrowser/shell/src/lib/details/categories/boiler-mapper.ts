/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';
import { createHeightFilter, createPowerSlider, createVolumeSlider } from './mapper-helper';

export class BoilerMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    createHeightFilter(this.filterManager);
    createPowerSlider(this.filterManager);
    createVolumeSlider(this.filterManager);
    this.getAllComponents(); //must be called last
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.objectHeight,
      DetailProperties.articleNumber,
      DetailProperties.volume,
      DetailProperties.power,
    ];
    return listMap;
  }

  getDetailsMap(): DetailProperty[] {
    const detailsMap: DetailProperty[] = [
      DetailProperties.category,
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.outletPattern,
      DetailProperties.articleNumber,
      DetailProperties.gtin,
      DetailProperties.etim,
      DetailProperties.objectHeight,
      DetailProperties.diameter,
      DetailProperties.power,
      DetailProperties.volume,
    ];
    return detailsMap;
  }
}
