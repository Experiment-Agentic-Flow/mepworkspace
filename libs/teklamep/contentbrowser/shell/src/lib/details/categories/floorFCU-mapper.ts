/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';

export class FloorFCUMapper extends DefaultMapper {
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
            objectPropertyName: 'lengthXWidthXHeight',
          },
          {
            labelName: 'articleNumber',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
          },
          {
            labelName: 'coolingCapacity',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.coolingCapacity',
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
            labelName: 'coolingPowerAt20C712',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.coolingPowerAt25C712PerceivedMedium',  // TODO: check
          },
          {
            labelName: 'heatingPowerAt20C7560',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingPowerAt20C7560Medium',
          },
          {
            labelName: 'heatingPowerAt20C9070',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.heatingPowerAt20C9070Medium',
          },
          {
            labelName: 'hydronicResistance',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.hydronicResistance',
          },
          {
            labelName: 'soundPressureLevelMedium',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.soundPressureLevelMedium',
          },
          {
            labelName: 'suitableForCooling',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.suitableForCooling',
          },
          {
            labelName: 'suitableForHeating',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.suitableForHeating',
          },
          {
            labelName: 'perceivedMedium',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.perceivedMedium', // TODO: check
          },
          {
            labelName: 'airVolumeHigh',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.airVolumeHigh',
          },
          {
            labelName: 'airVolumeLow',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.airVolumeLow',
          },
          {
            labelName: 'airVolumeMedium',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.airVolumeMedium',
          },
          {
            labelName: 'connectionVoltage',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.connectionVoltage',
          },
          {
            labelName: 'electricalPowerConsumption',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.electricalPowerConsumption',
          }
    ];
    return detailsMap;
  }
}
