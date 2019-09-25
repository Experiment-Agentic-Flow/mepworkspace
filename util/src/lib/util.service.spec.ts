/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { UtilsService } from './utils-service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { cold } from '@nrwl/nx/testing';
import {
  categories,
  searchModeContains,
  typeTranslateKey,
  outgoingDiameterTranslateKey,
  incomingDiameterTranslateKey,
  diameterTranslateKey
} from './util-data';
import { using } from 'jasmine-test-cases';
import { MeasureUnit } from './measure-unit';

fdescribe('UtilsService', () => {
  let utilService: UtilsService;
  const propertiesMock = [
    {
      propertyName: 'Type',
      searchMode: 'contains',
      translationKey: 'type'
    },
    {
      propertyName: 'Diameter1Description',
      sortingPropertyName: 'Diameter1',
      translationKey: 'diameter'
    }
  ];
  const componentsMock = [
    {
      id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
      attributeSets: {
        catalogArticle: {
          data: {
            ArticleProviderName: 'Unspecified',
            BodyOuterDiameter: 0,
            ConnectionType1: 15,
            Diameter1: 16,
            Diameter1Description: '16',
            ExternalLength1: 11,
            InsulationThickness: 0,
            Language: 'EN-EN',
            Length1: 0,
            Length2: 15,
            Length3: 0,
            NormId: 0,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            ProductSeries: '1M',
            Runner: 0,
            Source: 0,
            Subcategory: 'ROUNDED',
            Type: 'Cover'
          }
        }
      }
    },
    {
      id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
      attributeSets: {
        catalogArticle: {
          data: {
            ArticleProviderName: 'Unspecified',
            BodyOuterDiameter: 0,
            ConnectionType1: 15,
            Diameter1: 89,
            Diameter1Description: '89',
            ExternalLength1: 38,
            InsulationThickness: 0,
            Language: 'EN-EN',
            Length1: 0,
            Length2: 39,
            Length3: 0,
            NormId: 0,
            OuterDiameter1: 0,
            OuterDiameterLength1: 0,
            ProductSeries: '1M',
            Runner: 0,
            Source: 0,
            Subcategory: 'ROUNDED',
            Type: 'Cover'
          }
        }
      }
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [UtilsService]
    });

    utilService = TestBed.get(UtilsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(utilService).toBeTruthy();
  });

  using
    .cases(
      [
        {
          category: 'endPiece',
          components: componentsMock
        },
        {
          selectableItems: {
            Type: [
              {
                disabled: false,
                displayValue: 'Cover',
                measureUnit: 0,
                softSelected: false,
                sortingValue: undefined,
                value: 'Cover'
              }
            ],
            Diameter1Description: [
              {
                disabled: false,
                displayValue: '16',
                measureUnit: 0,
                softSelected: false,
                sortingValue: 16,
                value: '16'
              },
              {
                disabled: false,
                displayValue: '89',
                measureUnit: 0,
                softSelected: false,
                sortingValue: 89,
                value: '89'
              }
            ]
          }
        }
      ],
      [
        {
          category: 'endPiece',
          components: []
        },
        {
          selectableItems: {}
        }
      ]
    )
    .it('should retrieve components', (input, expectedResult) => {
      const mockedComponents = { a: input.components };
      const expectedReturnValue = {
        a: {
          selectableItems: expectedResult.selectableItems,
          components: input.components
        }
      };
      const mockedCollectionList = cold('-----a-----|', mockedComponents);
      const expectedObservable = cold('-----a-----|', expectedReturnValue);
      spyOn((utilService as any).service, 'getCollectionList').and.returnValue(
        mockedCollectionList
      );

      const result = utilService.getSelectableProperties(
        input.category,
        'test'
      );

      expect(
        (utilService as any).service.getCollectionList
      ).toHaveBeenCalledTimes(1);
      expect(result).toBeObservable(expectedObservable);
    });

  using
    .cases(
      ['DN80', MeasureUnit.DN],
      [`3/4''`, MeasureUnit.inch],
      ['GF 340 (in - out)', MeasureUnit.none],
      ['9m', MeasureUnit.m],
      ['9mm', MeasureUnit.mm]
    )
    .it('test determine measure unit', (value, expectedResult) => {
      const result = (utilService as any).determineMeasureUnit(value);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases(
      [
        new Map([
          [
            'endPiece',
            [
              {
                propertyName: 'Type',
                translationKey: typeTranslateKey,
                searchMode: searchModeContains
              },
              {
                propertyName: 'Diameter1Description',
                translationKey: diameterTranslateKey,
                sortingPropertyName: 'Diameter1'
              }
            ]
          ],
          [
            'bend',
            [
              {
                propertyName: 'Type',
                translationKey: typeTranslateKey,
                searchMode: searchModeContains
              },
              {
                propertyName: 'Diameter1Description',
                translationKey: incomingDiameterTranslateKey,
                sortingPropertyName: 'Diameter1'
              },
              {
                propertyName: 'Diameter2Description',
                translationKey: outgoingDiameterTranslateKey,
                sortingPropertyName: 'Diameter2'
              }
            ]
          ],
          [
            'connection',
            [
              {
                propertyName: 'Type',
                translationKey: typeTranslateKey,
                searchMode: searchModeContains
              },
              {
                propertyName: 'Diameter1Description',
                translationKey: incomingDiameterTranslateKey,
                sortingPropertyName: 'Diameter1'
              },
              {
                propertyName: 'Diameter2Description',
                translationKey: outgoingDiameterTranslateKey,
                sortingPropertyName: 'Diameter2'
              }
            ]
          ]
        ]),
        [
          {
            id: 'bend',
            name: 'bend'
          },
          {
            id: 'connection',
            name: 'connection'
          },
          {
            id: 'endPiece',
            name: 'endPiece'
          }
        ]
      ],
      [new Map(), []]
    )
    .it(
      'test add fitting and categories',
      (mockedCategories, expectedResult) => {
        spyOn(categories, 'keys').and.returnValue(mockedCategories.keys());

        const result = utilService.addFittingsCategories();

        expect(result).toEqual(expectedResult);
      }
    );

  using
    .cases(
      [
        {
          category: {
            propertyName: 'Diameter1Description',
            sortingPropertyName: 'Diameter1',
            translationKey: 'diameter'
          },
          component: {
            id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
            attributeSets: {
              catalogArticle: {
                data: {
                  ArticleProviderName: 'Unspecified',
                  BodyOuterDiameter: 0,
                  ConnectionType1: 15,
                  Diameter1: 16,
                  Diameter1Description: '16',
                  ExternalLength1: 11,
                  InsulationThickness: 0,
                  Language: 'EN-EN',
                  Length1: 0,
                  Length2: 15,
                  Length3: 0,
                  NormId: 0,
                  OuterDiameter1: 0,
                  OuterDiameterLength1: 0,
                  ProductSeries: '1M',
                  Runner: 0,
                  Source: 0,
                  Subcategory: 'ROUNDED',
                  Type: 'Cover'
                }
              }
            }
          }
        },
        {
          Diameter1Description: [
            {
              disabled: false,
              displayValue: '16',
              measureUnit: 0,
              softSelected: false,
              sortingValue: 16,
              value: '16'
            }
          ]
        }
      ],
      [
        {
          category: {
            propertyName: 'Diameter1Description',
            sortingPropertyName: 'Diameter1',
            translationKey: 'diameter'
          },
          component: {
            id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
            attributeSets: {
              catalogArticle: {
                data: undefined
              }
            }
          }
        },
        {
          Diameter1Description: [
            {
              disabled: false,
              displayValue: '-',
              measureUnit: 0,
              softSelected: false,
              sortingValue: undefined,
              value: '-'
            }
          ]
        }
      ],
      [
        {
          category: {
            propertyName: 'Diameter1Description',
            sortingPropertyName: 'Diameter1',
            translationKey: 'diameter'
          },
          component: undefined
        },
        {}
      ]
    )
    .it('test if property set is populated', (input, expectedResult) => {
      const result = {};

      (utilService as any).populatePropertySet(
        input.category,
        input.component,
        result
      );

      expect(result).toEqual(expectedResult);
    });
});
