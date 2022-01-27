/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';

export class RadiatorMapper extends DefaultMapper {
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
            labelName: 'lengthXHeight',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
          },
          {
            labelName: 'subcategory',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.subcategory',
          },
          {
            labelName: 'type',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
          },
          {
            labelName: 'power',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.power',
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
            labelName: 'subcategory',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.subcategory',
          },
          {
            labelName: 'productSeries',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.productSeries',
          },
          {
            labelName: 'type',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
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
            labelName: 'height',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.height',
          },
          {
            labelName: 'diameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
          },
          {
            labelName: 'hpAt',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingPowerAt20C',
          },
          {
            labelName: 'maximumOperatingPressure',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumOperatingPressure',
          },
          {
            labelName: 'nExponent',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.nExponent',
          }
    ];
    return detailsMap;
  }
}
