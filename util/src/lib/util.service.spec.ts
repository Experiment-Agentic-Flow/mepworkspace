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
  incomingDiameterTranslateKey
} from './util-data';
import { using } from 'jasmine-test-cases';
import { MeasureUnit } from './measure-unit';

describe('UtilsService', () => {
  let utilService: UtilsService;

  const diameter1DescriptionMock = [
    {
      disabled: false,
      displayValue: '16',
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: '16'
    },
    {
      disabled: false,
      displayValue: '50',
      measureUnit: 0,
      softSelected: false,
      sortingValue: 50,
      value: '50'
    },
    {
      disabled: false,
      displayValue: '60',
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: '60'
    },
    {
      disabled: false,
      displayValue: '89',
      measureUnit: 0,
      softSelected: false,
      sortingValue: 89,
      value: '89'
    },
    {
      disabled: false,
      displayValue: 'Flexible Pipe',
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: 'Flexible Pipe'
    },
    {
      disabled: false,
      displayValue: 'Pipe',
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: 'Pipe'
    },
    {
      disabled: false,
      displayValue: '1mm',
      measureUnit: 2,
      softSelected: false,
      sortingValue: 1,
      value: '1mm'
    },
    {
      disabled: false,
      displayValue: 'DN 15',
      measureUnit: 4,
      softSelected: false,
      sortingValue: 15,
      value: 'DN15'
    }
  ];

  const diameter1DescriptionEmptyMock = [
    {
      disabled: false,
      displayValue: '-',
      measureUnit: 0,
      softSelected: false,
      sortingValue: undefined,
      value: '-'
    }
  ];

  const categoryMock = {
    propertyName: 'Diameter1Description',
    sortingPropertyName: 'Diameter1',
    translationKey: 'diameter'
  };

  const propertiesMock = [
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
            Diameter1: undefined,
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
    },
    {
      id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
      attributeSets: {
        catalogArticle: {
          data: {
            ArticleProviderName: 'Unspecified',
            Diameter1: undefined,
            Diameter1Description: 'Pipe',
            Language: 'EN-EN',
            Type: 'Cover'
          }
        }
      }
    },
    {
      id: 'cbc06130-3e39-43f2-b3bf-bb90dacf8f26',
      attributeSets: {
        catalogArticle: {
          data: {
            ArticleProviderName: 'Unspecified',
            Diameter1: undefined,
            Diameter1Description: 'Flexible Pipe',
            Language: 'EN-EN',
            Type: 'Cover'
          }
        }
      }
    },
    {
      id: 'cbc06150-3e39-43f2-b3bf-bb90dacf8f26',
      attributeSets: {
        catalogArticle: {
          data: {
            ArticleProviderName: 'Unspecified',
            BodyOuterDiameter: 0,
            ConnectionType1: 15,
            Diameter1: undefined,
            Diameter1Description: '60',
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
            Diameter1: 50,
            Diameter1Description: '50',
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
    },
    {
      id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
      attributeSets: {
        catalogArticle: {
          data: {
            ArticleProviderName: 'Unspecified',
            BodyOuterDiameter: 0,
            ConnectionType1: 15,
            Diameter1: 15,
            Diameter1Description: 'DN15',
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
    },
    {
      id: '46365c0c-9c48-49c4-a3d2-6db6165399a9',
      attributeSets: {
        catalogArticle: {
          data: {
            ArticleProviderName: 'Unspecified',
            BodyOuterDiameter: 0,
            ConnectionType1: 15,
            Diameter1: 1,
            Diameter1Description: '1mm',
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
      providers: [
        UtilsService,
        {
          provide: 'msdsApiUrl',
          useValue:
            'https://stg-mepschemadataservice.mepdevelopment.com/api/v1/'
        }
      ]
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
            Diameter1Description: diameter1DescriptionMock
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
          ['endPiece', [propertiesMock[0], propertiesMock[1]]],
          ['bend', propertiesMock],
          ['connection', propertiesMock]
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
          category: categoryMock,
          component: componentsMock[0]
        },
        {
          Diameter1Description: [diameter1DescriptionMock[0]]
        }
      ],
      [
        {
          category: categoryMock,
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
          Diameter1Description: diameter1DescriptionEmptyMock
        }
      ],
      [
        {
          category: categoryMock,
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
