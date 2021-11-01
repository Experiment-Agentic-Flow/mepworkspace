/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { DetailProperty } from '@hcworkspace/teklamep/shared/entity-details';

export const valvesDetailsMap: DetailProperty[] = [
  {
    labelName: 'Category',
    objectPropertyName: 'product.componentGroup',
  },
  {
    labelName: 'manufacturer',
    objectPropertyName: 'product.manufacturerName',
  },
  {
    labelName: 'Specification',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
  },
  {
    labelName: 'type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
  },
  {
    labelName: 'Diameter',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
  },
  {
    labelName: 'Port-to-port length',
    objectPropertyName: 'portToPortLength',
  },
  {
    labelName: 'Connection type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.connectionType1',
  },
  {
    labelName: 'Control Type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.controlType',
  },
  {
    labelName: 'Article Number',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
  },
  {
    labelName: 'Gtin',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.gtin',
  },
  {
    labelName: 'Etim',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.etim',
  },
  {
    labelName: 'Pressure stage',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.pressureStage',
  },
  {
    labelName: 'Temperature range',
    objectPropertyName: 'temperatureRange',
  },
  {
    labelName: 'Maximum differential pressure at 20°C',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumPressureDifference',
  },
];
export const valvesListMap: DetailProperty[] = [
  {
    labelName: 'manufacturer',
    objectPropertyName: 'product.manufacturerName',
  },
  {
    labelName: 'type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
  },
  {
    labelName: 'Specification',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
  },
  {
    labelName: 'Article Number',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
  },
  {
    labelName: 'Diameter',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
  },
  {
    labelName: 'Control Type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.controlType',
  },
];

export const pumpsDetailsMap: DetailProperty[] = [
  {
    labelName: 'Category',
    objectPropertyName: 'product.componentGroup',
  },
  {
    labelName: 'manufacturer',
    objectPropertyName: 'product.manufacturerName',
  },
  {
    labelName: 'Specification',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
  },
  {
    labelName: 'type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
  },
  {
    labelName: 'Diameter',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
  },
  {
    labelName: 'Port-to-port length',
    objectPropertyName: 'portToPortLength',
  },
  {
    labelName: 'Connection type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.connectionType1',
  },
  {
    labelName: 'Control Type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.controlType',
  },
  {
    labelName: 'Article Number',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
  },
  {
    labelName: 'Gtin',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.gtin',
  },
  {
    labelName: 'Etim',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.etim',
  },
  {
    labelName: 'Pressure stage',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.pressureStage',
  },
  {
    labelName: 'Temperature range',
    objectPropertyName: 'temperatureRange',
  },
  {
    labelName: 'Maximum differential pressure at 20°C',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.maximumPressureDifference',
  },
];
export const pumpsListMap: DetailProperty[] = [
  {
    labelName: 'manufacturer',
    objectPropertyName: 'product.manufacturerName',
  },
  {
    labelName: 'type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.type',
  },
  {
    labelName: 'Specification',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.specification',
  },
  {
    labelName: 'Article Number',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.manufacturerArtNo',
  },
  {
    labelName: 'Diameter',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
  },
  {
    labelName: 'Control Type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.controlType',
  },
];

export const flangeDetailsMap: DetailProperty[] = [
  {
    labelName: 'category',
    objectPropertyName: 'product.componentGroup',
  },
  {
    labelName: 'type',
    objectPropertyName: 'contributors.stabi.data.templateAttributes.type',
  },
  {
    labelName: 'manufacturer',
    objectPropertyName: 'manufacturerName',
  },
  {
    labelName: 'Diameter 1 Type',
    objectPropertyName: 'contributors.stabi.data.templateAttributes.diameter1Description',
  },
  {
    labelName: 'Diameter 1',
    objectPropertyName: 'contributors.stabi.data.templateAttributes.diameter1',
  },
  {
    labelName: 'Diameter 2 Type',
    objectPropertyName: 'contributors.stabi.data.templateAttributes.diameter2Description',
  },
  {
    labelName: 'Diameter 2',
    objectPropertyName: 'contributors.stabi.data.templateAttributes.diameter2',
  },
  {
    labelName: 'Product Series',
    objectPropertyName: 'contributors.stabi.data.templateAttributes.productSeries',
  },
];
export const flangeListMap: DetailProperty[] = [
  {
    labelName: 'category',
    objectPropertyName: 'product.componentGroup',
  },
  {
    labelName: 'type',
    objectPropertyName: 'product.type',
  },
  {
    labelName: 'manufacturer',
    objectPropertyName: 'product.manufacturerName',
  },
  {
    labelName: 'Diameter 1 Type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1Description',
  },
  {
    labelName: 'Diameter 1',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter1',
  },
  {
    labelName: 'Diameter 2 Type',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2Description',
  },
  {
    labelName: 'Diameter 2',
    objectPropertyName: 'contributors[provider=stabi].data.templateAttributes.diameter2',
  },
];