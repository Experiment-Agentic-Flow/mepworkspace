/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Entity } from '../util/element-model';

export class MsdsServiceMock {
     static get entities(): Entity[] {
         return [{
            id: '25269580-5548-4003-a541-7685e624d795',
            attributeSets: {
              item: {
                data: {
                  name: 'Elbow, 90° 28-28',
                  manufacturer: 'ad53b956-e402-4287-88a6-fd3e39f28e9c',
                  productLine: 'aaff56db-106d-4449-9b97-4131d94db27c',
                  sheet: '29b90edb-b701-4e10-be9c-4e05d4880e4e',
                  usage: 'Piping',
                  category: 'BEND',
                  subcategory: 'STANDARD'
                }
              },
              catalogArticle: {
                data: {
                  angle: 90.0,
                  internalLength1: 0.0,
                  internalLength2: 0.0,
                  connectionType2: 15,
                  diameter2: 28.0,
                  diameter2Description: '28',
                  length2: 16.0,
                  externalLength2: 19.0,
                  outerDiameter2: 0.0,
                  outerDiameterLength2: 0.0,
                  connectionType1: 15,
                  diameter1: 28.0,
                  diameter1Description: '28',
                  length1: 16.0,
                  externalLength1: 19.0,
                  outerDiameter1: 0.0,
                  outerDiameterLength1: 0.0,
                  bodyOuterDiameter: 0.0,
                  insulationThickness: 0.0,
                  articleProviderName: 'Unspecified',
                  productlineName: 'Copper',
                  runner: 0,
                  source: 0,
                  subcategory: 'STANDARD',
                  type: 'Elbow, 90°',
                  language: 'EN-EN',
                  productSeries: '2M short',
                  normId: 0
                }
              }
            }
            }];
     }
 }
