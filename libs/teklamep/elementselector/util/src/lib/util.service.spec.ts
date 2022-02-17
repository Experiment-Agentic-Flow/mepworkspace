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
        UtilsService,
        {
          provide: 'msdsApiUrl',
          useValue: '',
        },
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
      [
        'Piping',
        'Round',
        UserConfig.UseTopazV3 ? UtilServiceMocks.itemWithComponentsTopazV3 : UtilServiceMocks.itemWithComponents,
        UserConfig.UseTopazV3 ? UtilServiceMocks.selectableItemsTopazV3 : UtilServiceMocks.selectableItems,
      ],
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
      spyOn((utilService as any).service, 'getCollectionList').and.returnValue(mockedCollectionList);

      spyOn(utilService, 'populatePropertySet').and.callThrough();

      const result = utilService.getSelectableProperties(discipline, shape, input.category, 'test');

      expect((utilService as any).service.getCollectionList).toHaveBeenCalledTimes(1);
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
      [
        UserConfig.UseTopazV3 ? UtilServiceMocks.itemWithOneComponentTopazV3 : UtilServiceMocks.itemWithOneComponent,
        UtilServiceMocks.mockedSelectableProperty,
      ],
      [UtilServiceMocks.itemWithUndefinedComponent, new SelectableItem()]
    )
    .it('test if property set is populated', (input, expectedResult) => {
      const result = utilService.populatePropertySet(input.category, input.component);

      expect(result).toEqual(expectedResult);
    });

  using.cases([null], [undefined]).it('getValidComponent pipe editComponent', (editComponent) => {
    expect(utilService.getValidEditComponent(editComponent)).toBeObservable(cold('|'));
  });

  using
    .cases([UtilServiceMocks.pipeComponent, UtilServiceMocks.pipeComponent], [UtilServiceMocks.bendComponent, null])
    .it('getValidComponent pipe', (editComponent, expectedResult) => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFlowpaths);
      spyOn((utilService as any).msdsService, 'getManufacturerById').and.returnValue(
        cold('(a|)', { a: { name: 'Unspecified' } })
      );
      spyOn((utilService as any).msdsService, 'getProductLineById').and.returnValue(
        cold('(b|)', {
          b: {
            attributeSets: {
              item: {
                data: {
                  description: 'Piping',
                },
              },
            },
          },
        })
      );
      expect(utilService.getValidEditComponent(editComponent)).toBeObservable(hot('(a|)', { a: expectedResult }));
    });

  using
    .cases(
      [UtilServiceMocks.ductComponent, UtilServiceMocks.ductComponent, OpenMode.ForFlowpaths],
      [UtilServiceMocks.bendComponent, UtilServiceMocks.bendComponent, OpenMode.ForFittings],
      [UtilServiceMocks.bendComponent, null, OpenMode.ForFlowpaths]
    )
    .it('getValidComponent duct', (editComponent, expectedResult, openMode) => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(openMode);
      spyOn((utilService as any).msdsService, 'getManufacturerById').and.returnValue(
        cold('(a|)', { a: { name: 'Unspecified' } })
      );
      spyOn((utilService as any).msdsService, 'getProductLineById').and.returnValue(
        cold('(b|)', {
          b: {
            attributeSets: {
              item: {
                data: {
                  description: 'Ventilation',
                },
              },
            },
          },
        })
      );
      expect(utilService.getValidEditComponent(editComponent)).toBeObservable(hot('(a|)', { a: expectedResult }));
    });

  using.cases([null], [undefined]).it('getValidComponent no editComponent', (editComponent) => {
    expect(utilService.getValidEditComponent(editComponent)).toBeObservable(cold('|'));
  });

  using
    .cases(
      [UtilServiceMocks.couplingComponent, UtilServiceMocks.couplingComponent],
      [UtilServiceMocks.pipeComponent, null]
    )
    .it('getValidComponent fitting', (editComponent, expectedResult) => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFittings);
      spyOn((utilService as any).msdsService, 'getManufacturerById').and.returnValue(
        cold('(a|)', {
          a: { name: 'Steel' },
        })
      );
      spyOn((utilService as any).msdsService, 'getProductLineById').and.returnValue(
        cold('(b|)', {
          b: {
            attributeSets: {
              item: {
                data: {
                  description: 'Piping',
                },
              },
            },
          },
        })
      );
      expect(utilService.getValidEditComponent(editComponent)).toBeObservable(hot('(a|)', { a: expectedResult }));
    });

  using
    .cases([UtilServiceMocks.couplingComponent], [UtilServiceMocks.pipeComponent])
    .it('getValidComponent null ProductLine', (editComponent) => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFittings);
      spyOn((utilService as any).msdsService, 'getManufacturerById').and.returnValue(
        cold('(a|)', { a: { name: 'Unspecified' } })
      );
      spyOn((utilService as any).msdsService, 'getProductLineById').and.returnValue(cold('(a|)', { a: null }));
      expect(utilService.getValidEditComponent(editComponent)).toBeObservable(hot('(a|)', { a: null }));
    });

  using
    .cases([UtilServiceMocks.couplingComponent], [UtilServiceMocks.pipeComponent])
    .it('getValidComponent error ProductLine', (editComponent) => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFittings);
      spyOn((utilService as any).msdsService, 'getManufacturerById').and.returnValue(
        cold('(a|)', { a: { name: 'Unspecified' } })
      );
      spyOn((utilService as any).msdsService, 'getProductLineById').and.returnValue(cold('#'));
      expect(utilService.getValidEditComponent(editComponent)).toBeObservable(hot('#'));
    });

  using
    .cases([UtilServiceMocks.couplingComponent], [UtilServiceMocks.pipeComponent])
    .it('getValidComponent null Manufacturer', (editComponent) => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFittings);
      spyOn((utilService as any).msdsService, 'getManufacturerById').and.returnValue(cold('(a|)', { a: null }));
      spyOn((utilService as any).msdsService, 'getProductLineById').and.returnValue(
        cold('(a|)', { a: { name: 'Steel' } })
      );
      expect(utilService.getValidEditComponent(editComponent)).toBeObservable(hot('(a|)', { a: null }));
    });

  using
    .cases([UtilServiceMocks.couplingComponent], [UtilServiceMocks.pipeComponent])
    .it('getValidComponent error ProductLine', (editComponent) => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(OpenMode.ForFittings);
      spyOn((utilService as any).msdsService, 'getManufacturerById').and.returnValue(cold('#'));
      spyOn((utilService as any).msdsService, 'getProductLineById').and.returnValue(
        cold('(a|)', { a: { name: 'Steel' } })
      );
      expect(utilService.getValidEditComponent(editComponent)).toBeObservable(hot('#'));
    });

  [
    {
      openMode: OpenMode.ForFlowpaths,
      editComponent: UtilServiceMocks.pipeComponentTopazV3,
      expectedResult: UtilServiceMocks.pipeComponentTopazV3,
    },
    { openMode: OpenMode.ForFittings, editComponent: UtilServiceMocks.pipeComponentTopazV3, expectedResult: null },
    { openMode: 'wrongOpenMode', editComponent: UtilServiceMocks.pipeComponentTopazV3, expectedResult: null },
  ].forEach((testCase) =>
    it('getValidComponentTopazV3', () => {
      spyOnProperty(UserConfig, 'OpenMode').and.returnValue(testCase.openMode);

      expect(utilService.getValidEditComponentTopazV3(testCase.editComponent)).toBeObservable(
        hot('(a|)', { a: testCase.expectedResult })
      );
    })
  );
});
