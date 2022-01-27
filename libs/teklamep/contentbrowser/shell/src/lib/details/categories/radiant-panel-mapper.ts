/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';

export class RadiantPanelMapper extends DefaultMapper {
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
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.height',
          },
          {
            labelName: 'articleNumber',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
          },
          {
            labelName: 'coolingCapacity',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.coolingCapacity',    // TODO: check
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
            labelName: 'perforationType',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.perforationType',
          },
          {
            labelName: 'insulationType',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.insulationType',
          },
          {
            labelName: 'installationType',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.installationType',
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
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.etimArticleNumber',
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
            labelName: 'numberOfLoops',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.numberOfLoops',
          },
          {
            labelName: 'coolingPower',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.coolingPower',
          },
          {
            labelName: 'heatingPower',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingPower',
          },
          {
            labelName: 'pressureClass',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.pressureClass',
          },
          {
            labelName: 'nExponent',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.nExponent',
          },
          {
            labelName: 'waterContent',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.waterContent',
          }
    ];
    return detailsMap;
  }
}
