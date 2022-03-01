/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { cold, hot } from 'jasmine-marbles';
import { using } from 'jasmine-test-cases';
import { MeasureUnit } from './measure-unit';

import { UtilsService } from './utils-service';
import { UtilServiceMocks } from './util.service.mocks';
import { SelectableItem } from './selectable-item';
import { OpenMode, UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';
import { getShapes, RectangularRoundShape, RectangularShape, RoundRectangularShape, RoundShape } from '..';
import { ContentService } from '@hcworkspace/teklamep/shared/content-service';

describe('UtilsService', () => {
  let utilService: UtilsService;
  const mockedShapes = [
    {
      id: RoundShape,
      name: RoundShape,
    },
    {
      id: RectangularShape,
      name: RectangularShape,
    },
    {
      id: RoundRectangularShape,
      name: RoundRectangularShape,
    },
    {
      id: RectangularRoundShape,
      name: RectangularRoundShape,
    },
  ];
  const mockedVentilationShapes = [
    {
      id: RoundShape,
      name: RoundShape,
    },
    {
      id: RectangularShape,
      name: RectangularShape,
    },
  ];
  const mockedPipingShapes = [
    {
      id: RoundShape,
      name: RoundShape,
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentService,
        UtilsService,
        {
          provide: 'topazV3ApiUrl',
          useValue: '',
        },
      ],
    });

    utilService = TestBed.inject(UtilsService);
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('should create', () => {
    expect(utilService).toBeTruthy();
  });

  using
    .cases(
      [null, null, mockedShapes],
      ['Ventilation', 'flowpath', mockedVentilationShapes],
      ['Piping', 'flowpath', mockedPipingShapes],
      ['Piping', null, mockedPipingShapes]
    )
    .it('get shapes', (discipline, fitting, expectedResult) => {
      expect(getShapes(discipline, fitting)).toEqual(expectedResult);
    });

  using
    .cases(
      ['Piping', 'Round', UtilServiceMocks.itemWithComponents, UtilServiceMocks.selectableItems],
      ['Duct', 'Rectangular', UtilServiceMocks.itemWithoutComponents, UtilServiceMocks.emptySelectableItems],
      ['Duct', 'Rectangular - Round', UtilServiceMocks.itemWithoutComponents, UtilServiceMocks.emptySelectableItems],
      ['Duct', 'Round - Rectangular', UtilServiceMocks.itemWithoutComponents, UtilServiceMocks.emptySelectableItems]
    )
    .it('should retrieve components', (discipline, shape, input, expectedResult) => {
      const mockedCollectionList = cold('(a|)', {
        a: input.components,
      });
      const expectedObservable = cold('(a|)', {
        a: {
          selectableItems: expectedResult.selectableItems,
          components: input.components,
        },
      });
      spyOn((utilService as any).contentService, 'getCollectionList').and.returnValue(mockedCollectionList);

      spyOn(utilService, 'populatePropertySet').and.callThrough();

      const result = utilService.getSelectableProperties(discipline, shape, input.category, 'test');

      expect((utilService as any).contentService.getCollectionList).toHaveBeenCalledTimes(1);
      expect(result).toBeObservable(expectedObservable);
    });

  using
    .cases(
      ['DN80', MeasureUnit.DN],
      ['Flexible pipe DN80', MeasureUnit.none],
      [`3/4''`, MeasureUnit.inch],
      [`1 3/4''`, MeasureUnit.inch],
      [`Flexible pipe 1 3/4''`, MeasureUnit.none],
      ['GF 340 (in - out)', MeasureUnit.none],
      ['9m', MeasureUnit.m],
      ['0.5m', MeasureUnit.m],
      ['1,5m', MeasureUnit.m],
      ['Flexible pipe 1.5m', MeasureUnit.none],
      ['9mm', MeasureUnit.mm],
      ['0.5mm', MeasureUnit.mm],
      ['1,5mm', MeasureUnit.mm],
      ['0.12323m', MeasureUnit.m],
      ['100.43433mm', MeasureUnit.mm],
      ['1m', MeasureUnit.m],
      ['DN1', MeasureUnit.DN],
      ['213213.312312m', MeasureUnit.m],
      ['213213.312312mm', MeasureUnit.mm],
      [`0''`, MeasureUnit.inch],
      ['DN0', MeasureUnit.DN],
      ['0m', MeasureUnit.m],
      ['0mm', MeasureUnit.mm]
    )
    .it('test determine measure unit', (value, expectedResult) => {
      const result = (utilService as any).determineMeasureUnit(value);

      expect(result).toEqual(expectedResult);
    });

  using
    .cases(
      [UtilServiceMocks.itemWithOneComponent, UtilServiceMocks.mockedSelectableProperty],
      [UtilServiceMocks.itemWithUndefinedComponent, new SelectableItem()],
      [UtilServiceMocks.itemWithOneComponentAndMissingCategory, new SelectableItem()]
    )
    .it('test if property set is populated', (input, expectedResult) => {
      const result = utilService.populatePropertySet(input.category, input.component);

      expect(result).toEqual(expectedResult);
    });

  [
    {
      openMode: OpenMode.ForFlowpaths,
      editComponent: UtilServiceMocks.pipeComponent,
      expectedResult: UtilServiceMocks.pipeComponent,
    },
    { openMode: OpenMode.ForFittings, editComponent: UtilServiceMocks.pipeComponent, expectedResult: null },
    { openMode: 'wrongOpenMode', editComponent: UtilServiceMocks.pipeComponent, expectedResult: null },
  ].forEach((testCase) =>
    it('getValidComponent', () => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(testCase.openMode);

      expect(utilService.getValidEditComponent(testCase.editComponent)).toBeObservable(
        hot('(a|)', { a: testCase.expectedResult })
      );
    })
  );
});
