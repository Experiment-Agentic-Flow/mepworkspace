/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';
import { FilterManager } from '../filter-manager';
import { DefaultMapper } from './default-mapper';

export class SeparatorMapper extends DefaultMapper {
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
            labelName: 'specification',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
          },
          {
            labelName: 'articleNumber',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
          },
          {
            labelName: 'diameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
          }
          // TODO: to be added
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
            labelName: 'specification',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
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
            labelName: 'diameter',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
          },
          {
            labelName: 'connectionType',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.connectionType1',
          },
          {
            labelName: 'pressureStage',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.pressureStage',
          },
          {
            labelName: 'maximumMediumTemperature',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumMediumTemperature',  // TODO: check
          },
          {
            labelName: 'mdpAt',
            objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumPressureDifference',
          }
    ];
    return detailsMap;
  }
}
