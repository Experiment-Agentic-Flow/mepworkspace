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
import {
  pipeFittingsCategories,
  RectangularRoundShape,
  RectangularShape,
  RoundRectangularShape,
  RoundShape,
  SelectableProperties,
} from '..';
import { ContentService, Property, Dimension } from '@hcworkspace/teklamep/shared/content-service';
import { of } from 'rxjs';
import { UserConfig } from '@hcworkspace/teklamep/shared/utils/user-config';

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
        {
          provide: 'predefinedServiceUrl',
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
     ['Piping', 'Round','test' ,UtilServiceMocks.itemWithComponents, UtilServiceMocks.selectableItems],
      ['Piping', 'Round','test', UtilServiceMocks.ductWithComponents, {selectableItems:{}}]
    )
    .it('should retrieve components', (discipline, shape,productline, input, expectedResult) => {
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
      const result = utilService.getSelectableProperties(
        discipline,
        shape,
        input.category,
        productline,
        pipeFittingsCategories
      );

      expect((utilService as any).contentService.getCollectionList).toHaveBeenCalledTimes(1);
      expect(result).toBeObservable(expectedObservable);
    });

  [
    { productLine: null, fitting: 'fitting' },
    { productLine: 'productLine', fitting: '' },
    { productLine: 'productLine', fitting: '' },
  ].forEach((args) => {
    it('getSelectableProperties null productLine or fitting', async () => {
      spyOn((utilService as any).contentService, 'getCollectionList');

      const result = await utilService
        .getSelectableProperties('discipline', 'shape', args.fitting, args.productLine, pipeFittingsCategories)
        .toPromise();

      expect((utilService as any).contentService.getCollectionList).toHaveBeenCalledTimes(0);
      expect(result.selectableItems).toEqual({});
      expect(result.components).toEqual([]);
    });
  });

  [
    {
      components: [{ component: 'component', openings: { ends: [{ isUserSpecified: true }] } }],
      expectedComponets: [{ component: 'component', openings: { ends: [{ isUserSpecified: true }] } }],
      dimensions: {
        connectionTypes: { connectionType1: 0 },
        categoryData: [{ angle: '15' }],
        openingsValues: [{ width1: 10 }],
      },
      category: 'elbow',
      shape: 'Rectangular',
      getCollectionListCalls: 1,
      getDimensionForUP: 1,
      stabiCategory: 'BENDRECT',
      elementGeneric: true,
    },
    {
      components: [],
      expectedComponets: [],
      dimensions: { connectionTypes: {}, categoryData: [], openingsValues: [] },
      category: 'elbow',
      shape: 'Round',
      getCollectionListCalls: 1,
      getDimensionForUP: 0,
      stabiCategory: 'BEND',
      elementGeneric: false,
    },
    {
      components: [],
      expectedComponets: [],
      dimensions: { connectionTypes: {}, categoryData: [], openingsValues: [] },
      category: 'duct',
      shape: 'Round',
      getCollectionListCalls: 1,
      getDimensionForUP: 0,
      stabiCategory: 'FLOWPATH',
      elementGeneric: false,
    },
    {
      components: null,
      expectedComponets: [],
      dimensions: { connectionTypes: {}, categoryData: [] },
      category: 'elbow',
      shape: 'Rectangular',
      getCollectionListCalls: 1,
      getDimensionForUP: 0,
      stabiCategory: 'BENDRECT',
      elementGeneric: false,
    },
  ].forEach((args) => {
    it('getSelectableProperties unspecified pls', async () => {
      spyOn(utilService as any, 'addSelectableItemsForUnspecifiedPLS');
      spyOn((utilService as any).contentService, 'getCollectionList').and.returnValue(of(args.components));
      spyOn((utilService as any).contentService, 'getDimensionsForUnspecifiedPLs').and.returnValue(of(args.dimensions));

      const result = await utilService
        .getSelectableProperties('discipline', args.shape, args.category, 'unspecifiedpls', pipeFittingsCategories)
        .toPromise();

      expect((utilService as any).contentService.getCollectionList).toHaveBeenCalledTimes(args.getCollectionListCalls);
      expect((utilService as any).contentService.getDimensionsForUnspecifiedPLs).toHaveBeenCalledTimes(
        args.getDimensionForUP
      );
      expect(result.components).toEqual(args.expectedComponets);
      expect(utilService.getUnspecifiedPlsConnectionTypes()).toEqual(args.dimensions.connectionTypes);
      expect(utilService.getUnspecifiedPlsCategoryData()).toEqual(args.dimensions.categoryData);
      expect(utilService.getStabiCategory()).toEqual(args.stabiCategory);
      expect(utilService.getUnspecifiedOpeningValuesKeys()).toEqual(
        args.dimensions.openingsValues ? Object.keys(args.dimensions.openingsValues) : []
      );
      expect(utilService.getIsElementGeneric()).toEqual(args.elementGeneric);
    });
  });

  it('mapUnspecifiedComponents unspecifiedCategory', async () => {
    spyOn((utilService as any).contentService, 'getDimensionsForUnspecifiedPLs');

    const result = await (utilService as any)
      .mapUnspecifiedComponents([], [{ component: 'component' }], 'testShape', 'someRandomKey')
      .toPromise();

    expect((utilService as any).contentService.getDimensionsForUnspecifiedPLs).toHaveBeenCalledTimes(0);
    expect(result.components).toEqual([]);
    expect(utilService.getIsElementGeneric()).toEqual(true);
  });

  it('mapUnspecifiedComponents no dimensions returned', async () => {
    spyOn((utilService as any).contentService, 'getDimensionsForUnspecifiedPLs').and.returnValue(of(''));

    const result = await (utilService as any)
      .mapUnspecifiedComponents([], [{ component: 'component' }], 'Rectangular', 'duct')
      .toPromise();

    expect((utilService as any).contentService.getDimensionsForUnspecifiedPLs).toHaveBeenCalledTimes(1);
    expect(result.components).toEqual([]);
    expect(utilService.getIsElementGeneric()).toEqual(true);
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
      [UtilServiceMocks.itemWithOneComponent, UtilServiceMocks.mockedSelectableProperty, undefined],
      [UtilServiceMocks.itemWithUndefinedComponent, new SelectableItem(), undefined],
      [UtilServiceMocks.itemWithOneComponentAndMissingCategory, new SelectableItem(), undefined],
      [
        {
          category: { propertyName: 'diameter1Description', sortingPropertyName: 'diameter1' },
          component: UtilServiceMocks.itemWithOneComponent.component,
        },
        UtilServiceMocks.mockedSelectableProperty,
        { diameter1Description: '16', diameter: '16' },
      ]
    )
    .it('test if property set is populated', (input, expectedResult, commonProperties) => {
      const result = utilService.populatePropertySet(
        input.category,
        input.component?.contributors[0].data.templateAttributes,
        commonProperties
      );

      expect(result).toEqual(expectedResult);
    });

  [
    {
      commonProperties: {
        type: 'test',
        diameter1Description: 'test',
        diameter100Description: 'test',
        productType: 'test',
        diameter: 'test',
      },
      expectedResult: 3,
    },
    { commonProperties: {}, expectedResult: 0 },
    { commonProperties: undefined, expectedResult: 0 },
  ].forEach((testCase) =>
    it('should get the correct number of selectable properties in the UI besides manufacturer and product line', () => {
      const result = utilService.getNoOfSelectableProperties(testCase.commonProperties);

      expect(result).toEqual(testCase.expectedResult);
    })
  );

  [
    { valueDescription: 'Elbow, 45°', valueToAdd:'Elbow, 45°', isDimension: false, expectedDisplayValue: 'Elbow, 45°', expectedValueToAdd: 'Elbow, 45°' },
    { valueDescription: '125', valueToAdd: 125, isDimension: true, expectedDisplayValue: '125 mm', expectedValueToAdd: '125' },
  ].forEach((testCase) =>
    it('convertUnspecifiedPropsToSelectableItem', () => {
      const result = (utilService as any).convertUnspecifiedPropsToSelectableItem(
        testCase.valueDescription,
        testCase.valueToAdd,
        testCase.isDimension
      );

      expect(result.displayValue).toEqual(testCase.expectedDisplayValue);
      expect(result.value).toEqual(testCase.expectedValueToAdd);
      expect(result.disabled).toEqual(false);
      expect(result.softSelected).toEqual(false);
    })
  );

  it('addSelectableItemsForUnspecifiedPLS', () => {
    const selectableItems: SelectableProperties = { type: [], width: [] };
    const dimensions: Dimension = {
      categoryData: [{ type: 'someType' }],
      connectionTypes: {},
      openingsValues: { width: [15, 30] },
      openingsDescriptions: { widthDescription: ['15', '30'] },
    };
    const properties: Property[] = [{ propertyName: 'type' }, { propertyName: 'widthDescription' }];

    (utilService as any).addSelectableItemsForUnspecifiedPLS(selectableItems, dimensions, properties);

    expect(selectableItems.type[0].value).toEqual('someType');
    expect(selectableItems.widthDescription[0].displayValue).toEqual('15 mm');
    expect(selectableItems.widthDescription[1].displayValue).toEqual('30 mm');
  });

  it('addSelectableItemsForUnspecifiedPLS no generatedArrays', () => {
    const selectableItems: SelectableProperties = { type: undefined, width: undefined };
    const dimensions: Dimension = {
      categoryData: [{ type: 'someType' }],
      connectionTypes: {},
      openingsValues: { width: [15, 30] },
      openingsDescriptions: { widthDescription: ['15', '30'] },
    };
    const properties: Property[] = [{ propertyName: 'type' }, { propertyName: 'widthDescription' }];

    (utilService as any).addSelectableItemsForUnspecifiedPLS(selectableItems, dimensions, properties);

    expect(selectableItems.type[0].value).toEqual('someType');
    expect(selectableItems.widthDescription[0].displayValue).toEqual('15 mm');
    expect(selectableItems.widthDescription[1].displayValue).toEqual('30 mm');
  });

  [
    {
      editComponent: {
        id: 'someId2',
        attributes:{
          shape :"Round"
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                category: 'SADDLERECTROUND',
              },
            },
          },
        ]
      },
      expectedShape :{
        id:RectangularRoundShape, 
        name: RectangularRoundShape
      },
    },
    {
      editComponent: {
        id: 'someId3',
        attributes:{
          shape :"Round"
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                category: 'SADDLEROUNDRECT',
              },
            },
          },
        ]
      },
      expectedShape :{
        id:RoundRectangularShape, 
        name: RoundRectangularShape
      },
    },
    {
      editComponent: {
        id: 'someId3',
        attributes:{
          shape :"Round"
        },
        contributors: [
          {
            provider: 'stabi',
            data: {
              templateAttributes: {
                category: 'SADDLE',

              },
            },
          },
        ]
      },
      expectedShape :{
        id:RoundShape, 
        name: RoundShape
      },
    },    {
      editComponent: {
        id: 'someId3',
        attributes:{
          shape :"Round"
        }},
     expectedShape :{
        id:RoundShape, 
        name: RoundShape
      },
    },
  ].forEach((testCase) =>

  it('get correct shape based on edit component', () => {

   let actualShape = utilService.getCorrectShapeBasedOnEditComponent(testCase.editComponent)

    expect(actualShape).toEqual(testCase.expectedShape);
  }));
});
