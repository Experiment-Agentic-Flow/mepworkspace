/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';

export class ManifoldMapper extends DefaultMapper {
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
            labelName: 'numberOfOutlets',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.numberOfOutlets',
          },
          {
            labelName: 'mainDiameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
          },
          {
            labelName: 'outletDiameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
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
            labelName: 'height',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.height',
          },
          {
            labelName: 'mainDiameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',  // TODO: check
          },
          {
            labelName: 'outletDiameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',  // TODO: check
          },
          {
            labelName: 'numberOfOutlets',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.numberOfOutlets',
          },
          {
            labelName: 'maximumOperatingPressure',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumOperatingPressure',
          }
    ];
    return detailsMap;
  }
}
