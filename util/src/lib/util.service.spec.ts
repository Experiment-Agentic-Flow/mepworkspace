/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { UtilsService } from './utils-service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { cold } from '@nrwl/nx/testing';
import { categories } from './util-data';
import { using } from 'jasmine-test-cases';
import { MeasureUnit } from './measure-unit';
import { UtilServiceMocks } from './util.service.mocks';

describe('UtilsService', () => {
  let utilService: UtilsService;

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
        UtilServiceMocks.itemWithComponents,
        UtilServiceMocks.selectableItems
      ],
      [
        UtilServiceMocks.itemWithoutComponents,
        UtilServiceMocks.emptySelectableItems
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
        UtilServiceMocks.categories,
        UtilServiceMocks.categoriesKeys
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
        UtilServiceMocks.itemWithOneComponent,
        UtilServiceMocks.itemWithDiameter1Description
      ],
      [
        UtilServiceMocks.itemWithOneComponentWithUndefinedData,
        UtilServiceMocks.itemWithEmptyDiameter1Description
      ],
      [
        UtilServiceMocks.itemWithUndefinedComponent,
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
