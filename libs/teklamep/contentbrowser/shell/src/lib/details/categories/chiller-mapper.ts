/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentPropertyPathConstants, PropertyConstants } from '@hcworkspace/teklamep/shared/content-service';
import { FiltersLabelsConstants } from './filters-labels';
import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';
import { DetailProperties } from './properties/detail-properties';
import { createLengthFilter, createHeightFilter, createWidthFilter } from './mapper-helper';

export class ChillerMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  createCategoryFilters(): void {
    this.createDefaultFilters();
    createLengthFilter(this.filterManager);
    createHeightFilter(this.filterManager);
    createWidthFilter(this.filterManager);
    this.createMaximumCoolingPowerSlider();
    this.getAllComponents(); //must be called last
  }

  private createMaximumCoolingPowerSlider() {
    this.filterManager.createSliderFilter(
      FiltersLabelsConstants.MaximumCoolingPower,
      PropertyConstants.maximumCoolingPower,
      PropertyConstants.stabiFilterMaximumCoolingPower,
      ComponentPropertyPathConstants.maximumCoolingPowerPath,
      this.filterManager.dataService.getAllPropertyValues(ComponentPropertyPathConstants.maximumCoolingPowerPath)
    );
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
      DetailProperties.manufacturer,
      DetailProperties.productSeries,
      DetailProperties.lengthXWidthXHeight,
      DetailProperties.articleNumber,
      DetailProperties.maximumCoolingPower,
      DetailProperties.diameter,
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
      DetailProperties.objectLength,
      DetailProperties.objectWidth,
      DetailProperties.objectHeight,
      DetailProperties.diameter,
      DetailProperties.maximumCoolingPower,
      DetailProperties.hydronicResistance,
    ];
    return detailsMap;
  }
}
