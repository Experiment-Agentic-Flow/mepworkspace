/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';
import { createDiametersFilter } from './mapper-helper';

export class AccessoriesMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    createDiametersFilter(this.filterManager);
    this.getAllComponents(); //must be called last
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.specification,
      DetailProperties.articleNumber,
      DetailProperties.diameter,
      DetailProperties.pressureStage,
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
