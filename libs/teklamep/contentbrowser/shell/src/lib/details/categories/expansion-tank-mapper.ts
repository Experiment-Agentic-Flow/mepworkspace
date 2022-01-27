/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';

export class ExpansionTankMapper extends DefaultMapper {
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
            labelName: 'height',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.height',
          },
          {
            labelName: 'articleNumber',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
          },
          {
            labelName: 'tankDiameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.tankDiameter',    // TODO: check
          },
          {
            labelName: 'volume',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.volume',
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
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.etimArticleNumber',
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
            labelName: 'volume',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.volume',
          },
          {
            labelName: 'maximumOperatingPressure',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumOperatingPressure',
          },
          {
            labelName: 'finalOperatingPressure',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.finalOperatingPressure',
          },
          {
            labelName: 'finalPressure',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.finalPressure',
          },
          {
            labelName: 'prePressure',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.prePressure',
          },
          {
            labelName: 'maxMediumTemperature',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maxMediumTemperature',    // TODO: check(max medium temp continuous)
          },
          {
            labelName: 'connectionVoltage',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.connectionVoltage',
          }
    ];
    return detailsMap;
  }
}
