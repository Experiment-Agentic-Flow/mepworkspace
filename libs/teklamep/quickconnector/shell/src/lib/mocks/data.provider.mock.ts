/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Entity } from '../util/element-model';

export class DataProviderMock {
     static get entities(): Entity[] {
         return [{
            id: '25269580-5548-4003-a541-7685e624d795',
            catalogArticleProperties: {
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
                },
                trimbnail: ''
            }];
     }

     static get topazMappedEntity() : Entity {
      return {
        id: 'ceb5914a-3c63-4e92-a24c-18062aa7a574',
        catalogArticleProperties: {
          angle: 90,
              internalLength1: 0,
              internalLength2: 0,
              connectionType2: 15,
              diameter2: 52,
              diameter2Description: "52",
              length2: 43,
              externalLength2: 32,
              outerDiameter2: 0,
              outerDiameterLength2: 0,
              connectionType1: 15,
              diameter1: 52,
              diameter1Description: "52",
              length1: 43,
              externalLength1: 32,
              outerDiameter1: 0,
              outerDiameterLength1: 0,
              bodyOuterDiameter: 0,
              insulationThickness: 0,
              insulationType: null,
              articleProviderName: "Unspecified",
              etimArticleClass: null,
              gln: null,
              gtin: null,
              internalArtNo: null,
              manufacturerArtNo: null,
              manufacturerUrl: null,
              prefab: null,
              productlineName: "Copper",
              productlineCreationDate: "0001-01-01T00:00:00Z",
              runner: 0,
              source: 0,
              subcategory: "STANDARD",
              type: "Elbow, 90°",
              language: "EN-EN",
              productSeries: "2M short",
              model: null,
              wholesaler: null,
              wholesalerArtNo: null,
              module: null,
              material: "Copper",
              norm: null,
              normId: 0,
              color: null
        },
        trimbnail: ''
      }
    }

    static get topazEntitiesMock() {
      return[
        {
        componentId: "ceb5914a-3c63-4e92-a24c-18062aa7a574",
        contributors: [
          {
            provider: "stabi",
            version: "1",
            data: {
              metaData: {
                typeName: "CatalogCircularBend",
                typeVersion: "1.0",
                version: 1,
                state: "Valid",
                language: null,
                regions: null,
                searchTerms: null,
                owner: null,
                source: null
              },
              templateAttributes: {
                angle: 90,
                internalLength1: 0,
                internalLength2: 0,
                connectionType2: 15,
                diameter2: 52,
                diameter2Description: "52",
                length2: 43,
                externalLength2: 32,
                outerDiameter2: 0,
                outerDiameterLength2: 0,
                connectionType1: 15,
                diameter1: 52,
                diameter1Description: "52",
                length1: 43,
                externalLength1: 32,
                outerDiameter1: 0,
                outerDiameterLength1: 0,
                bodyOuterDiameter: 0,
                insulationThickness: 0,
                insulationType: null,
                articleProviderName: "Unspecified",
                etimArticleClass: null,
                gln: null,
                gtin: null,
                internalArtNo: null,
                manufacturerArtNo: null,
                manufacturerUrl: null,
                prefab: null,
                productlineName: "Copper",
                productlineCreationDate: "0001-01-01T00:00:00Z",
                runner: 0,
                source: 0,
                subcategory: "STANDARD",
                type: "Elbow, 90°",
                language: "EN-EN",
                productSeries: "2M short",
                model: null,
                wholesaler: null,
                wholesalerArtNo: null,
                module: null,
                material: "Copper",
                norm: null,
                normId: 0,
                color: null
              }
            }
          },
          {
            provider: "materia",
            version: "1",
            data: {
              metaData: {
                typeName: "CatalogCircularBend",
                typeVersion: "1.0",
                version: 1,
                state: "Valid",
                language: null,
                regions: null,
                searchTerms: null,
                owner: null,
                source: null
              },
              templateAttributes: {
                angle: 45,
                internalLength1: 0,
                internalLength2: 0,
                connectionType2: 15,
                diameter2: 52,
                diameter2Description: "52",
                length2: 43,
                externalLength2: 32,
                outerDiameter2: 0,
                outerDiameterLength2: 0,
                connectionType1: 15,
                diameter1: 52,
                diameter1Description: "52",
                length1: 43,
                externalLength1: 32,
                outerDiameter1: 0,
                outerDiameterLength1: 0,
                bodyOuterDiameter: 0,
                insulationThickness: 0,
                insulationType: null,
                articleProviderName: "Unspecified",
                etimArticleClass: null,
                gln: null,
                gtin: null,
                internalArtNo: null,
                manufacturerArtNo: null,
                manufacturerUrl: null,
                prefab: null,
                productlineName: "Copper",
                productlineCreationDate: "0001-01-01T00:00:00Z",
                runner: 0,
                source: 0,
                subcategory: "STANDARD",
                type: "Elbow, 90°",
                language: "EN-EN",
                productSeries: "2M short",
                model: null,
                wholesaler: null,
                wholesalerArtNo: null,
                module: null,
                material: "Copper",
                norm: null,
                normId: 0,
                color: null
              }
            }
          }
        ]
      }]
    }

    static get topazEntitiesNoContributorsMock() {
      return[
        {
        componentId: "ceb5914a-3c63-4e92-a24c-18062aa7a574",
        contributors: []
      }]
    }

    static get topazEntitiesNoStabiContributorsMock() {
      return[
        {
        componentId: "ceb5914a-3c63-4e92-a24c-18062aa7a574",
        contributors: [
          {
            provider: "test",
            version: "1",
            data: {
              templateAttributes: {
                test: 'test'
              }
            }
          }
        ]
      }]
    }
 }
