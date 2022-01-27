/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';

export class HeatExchangerMapper extends DefaultMapper {
  constructor(filterManager: FilterManager) {
    super(filterManager);
  }

  getListMap(): DetailProperty[] {
    const listMap: DetailProperty[] = [
        {
            labelName: 'manufacturer',
            objectPropertyName: 'product.manufacturerName',
          },
          {
            labelName: 'productSeries',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.productSeries',
          },
          {
            labelName: 'lengthXWidthXHeight',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
          },
          {
            labelName: 'articleNumber',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
          },
          {
            labelName: 'numberOfPlates',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.numberOfPlates',
          },
          {
            labelName: 'heatingCapacity',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingCapacity',
          }
    ];
    return listMap;
  }

  getDetailsMap(): DetailProperty[] {
    const detailsMap: DetailProperty[] = [
        {
            labelName: 'category',
            objectPropertyName: 'product.componentGroup',
          },
          {
            labelName: 'manufacturer',
            objectPropertyName: 'product.manufacturerName',
          },
          {
            labelName: 'productSeries',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.productSeries',
          },
          {
            labelName: 'articleNumber',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
          },
          {
            labelName: 'gtin',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.gtin',
          },
          {
            labelName: 'etim',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.etimArticleClass',
          },
          {
            labelName: 'length',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.length',
          },
          {
            labelName: 'width',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.width',
          },
          {
            labelName: 'height',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.height',
          },
          {
            labelName: 'diameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
          },
          {
            labelName: 'numberOfPlates',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.numberOfPlates',
          },
          {
            labelName: 'pressureStage',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.pressureStage',
          },
          {
            labelName: 'mdpAt',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumPressureDifference',
          },
          {
            labelName: 'maximumSupplyTemperature',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumSupplyTemperature',
          },
          {
            labelName: 'maximumOperatingPressure',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumOperatingPressure',
          }
    ];
    return detailsMap;
  }
}
