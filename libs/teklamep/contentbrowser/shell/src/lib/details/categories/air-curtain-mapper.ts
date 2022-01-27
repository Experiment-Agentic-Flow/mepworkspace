/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';

export class AirCurtainMapper extends DefaultMapper {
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
            labelName: 'outletPattern',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.outletPattern',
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
            labelName: 'maximumCoolingPower',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumCoolingPower',
          },
          {
            labelName: 'maximumHeatingPower',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumHeatingPower',
          },
          {
            labelName: 'hydronicResistance',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.hydronicResistance',
          },
          {
            labelName: 'maximumSoundLevel',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumSoundLevel',
          },
          {
            labelName: 'maximumAirVolume',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumAirVolume',
          },
          {
            labelName: 'maximumMountingHeight',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumMountingHeight',
          },
          {
            labelName: 'electricalPowerConsumption',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.electricalPowerConsumption',
          },
    ];
    return detailsMap;
  }
}
