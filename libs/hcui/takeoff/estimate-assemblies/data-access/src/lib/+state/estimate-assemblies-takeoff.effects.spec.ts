import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of, throwError } from 'rxjs';
import { EstimateAssembliesTakeoffEffects } from './estimate-assemblies-takeoff.effects';
import { initialState } from './estimate-assemblies-takeoff.reducer';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as EstimateAssembliesTakeoffContainerAction from './containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.actions';
import * as EstimateAssembliesTakeoffActions from './estimate-assemblies-takeoff.actions';
import { AssemblyType, CalculationBaseType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyAction, AssemblyTakeoffDataAccessStateServiceInterface, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { MockService } from 'ng-mocks';
import { Assembly, AssemblyItem } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';

describe('EstimateAssembliesTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;
  let assemblyTakeoffService: AssemblyTakeoffService;
  let assemblyMapperService: AssemblyMapperService;
  let passedEstimateId: string;
  let passedItemId: string;

  beforeEach(() => {
    actions$ = new ReplaySubject(2);

    assemblyTakeoffService = MockService(AssemblyTakeoffService, {
      getAssemblyContents: (estimateId, itemId) => {passedEstimateId = estimateId; passedItemId = itemId; return of([{}] as any)},
    });

    assemblyMapperService = MockService(AssemblyMapperService, {
      mapEstimateLineItemToAssembly: () => {return ({} as any)},
    });

    let mockStateService = {
      assembliesContentProviders$: [],
      libraryContentProviders$: [],
    };

    TestBed.configureTestingModule({
      providers: [
        EstimateAssembliesTakeoffEffects, provideMockActions(() => actions$), provideMockStore({ initialState }),
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffService },
        { provide: AssemblyMapperService, useValue: assemblyMapperService },
        { provide: AssemblyTakeoffDataAccessStateServiceInterface, useFactory: () => mockStateService },
      ],
    });
  });

  let mockAssembly = (option) => {
    let assembly: Assembly = {
      id: undefined,
      assemblyType: AssemblyType.Length,
      catalog: 'test-catalog',
      itemId: 'item-id',
      description: 'assembly',
      measureType: ItemMeasureType.Count,
      items: [mockAssemblyItem1(), mockAssemblyItem2()],
    };

    if (option == 2)
      assembly.items = [mockAssemblyItem2(), mockAssemblyItem1()];

    return assembly;
  };

  const mockAssemblyItem1 = () => {
    const assemblyItem: AssemblyItem = {
      estimateLineItemId: 'id',
      assemblyItemId: 'id1',
      frequency: 1,
      catalogNumber: 'cat-no',
      itemType: 'item-type',
      laborHours: 1,
      laborQuantity: 1,
      manufacturer: 'manufacturer',
      material: 'material',
      measureType: ItemMeasureType.Count,
      quantity: 0,
      size: 'size',
      priceQuantity: 1,
      unitPrice: 0,
      totalQuantity: 0,
      itemDescription: 'assembly-item',
      itemId: 'assembly-item-1',
      catalog: 'catalog',
      laborValues: {},
    };

    return assemblyItem;
  };

  const mockAssemblyItem2 = () => {
    const assemblyItem: AssemblyItem = {
      estimateLineItemId: 'id',
      assemblyItemId: 'id1',
      frequency: 1,
      catalogNumber: 'cat-no',
      itemType: 'item-type',
      laborHours: 1,
      laborQuantity: 1,
      manufacturer: 'manufacturer',
      material: 'material',
      measureType: ItemMeasureType.Length,
      quantity: 0,
      size: 'size',
      priceQuantity: 1,
      unitPrice: 0,
      totalQuantity: 0,
      itemDescription: 'assembly-item',
      itemId: 'assembly-item-1',
      catalog: 'catalog',
      laborValues: {},
    };

    return assemblyItem;
  };

  it('should create', () => {
    const subject = TestBed.inject(EstimateAssembliesTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadingAssembly$', () => {
    it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
      const estimateItem = {
        catalog: Catalog.Custom,
        itemId: '1',
      };

      const result = {
        catalog: Catalog.Custom,
        itemId: undefined,
      };

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadingAssembly$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected( { content: estimateItem as any} ));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(result));
    });
  });

  describe('loadingRecommendedEstimateAssembly$', () => {
    it('should dispatch a contentLoading action when recommended content has been selected for takeoff', () => {
      const estimateItem = {
        catalog: Catalog.Custom,
        id: '1234',
      };

      const result = {
        catalog: Catalog.Custom,
        itemId: '1234',
      };

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadingRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(EstimateAssembliesTakeoffActions.recommendedContentSelected(
         { content: estimateItem as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]}} ));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading(result));
    });
  });

  describe('loadAssembly$', () => {
    it('should load additional content details from the estimate when an estimate assembly has been selected for takeoff', () => {
      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1', estimateId: 'estimate-id-1', id: 'item-id-1' };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected( { content: selectedContent as any } ));

      // Assert
      expect(passedEstimateId).toBe('estimate-id-1');
      expect(passedItemId).toBe('item-id-1');
    });

    it('should load additional content details from the estimate when a multiple instance estimate assembly has been selected for takeoff', () => {
      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1', estimateId: 'estimate-id-1', id: ['item-id-1', 'item-id-2'] };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected( { content: selectedContent as any } ));

      // Assert
      expect(passedEstimateId).toBe('estimate-id-1');
      expect(passedItemId).toBe('item-id-1');
    });

    it(`should set the assembly type to count when assembly items are all count`, () => {
      const assembly = mockAssembly(1);
      assembly.assemblyType = undefined;
      assembly.items[0].measureType = ItemMeasureType.Count;
      assembly.items[1].measureType = ItemMeasureType.Count;
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id' } as any };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));

      // Assert
      expect(emits[0].assembly.assemblyType).toEqual(AssemblyType.Count);
    });

    it(`should set the assembly type to length when assembly items are all length`, () => {
      const assembly = mockAssembly(1);
      assembly.assemblyType = undefined;
      assembly.items[0].measureType = ItemMeasureType.Length;
      assembly.items[1].measureType = ItemMeasureType.Length;
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id' } as any };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));

      // Assert
      expect(emits[0].assembly.assemblyType).toEqual(AssemblyType.Length);
    });

    it(`should set the assembly type to Length and count when assembly items are length and count`, () => {
      const assembly = mockAssembly(1);
      assembly.assemblyType = undefined;
      assembly.items[0].measureType = ItemMeasureType.Length;
      assembly.items[1].measureType = ItemMeasureType.Count;
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id' } as any };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));

      // Assert
      expect(emits[0].assembly.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    [
      {         
        testNumber: 1, expectedAssemblyType: AssemblyType.Length,
        items: [ 
          { calculationBase: CalculationBaseType.Length, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Length, measureType: ItemMeasureType.Length },
        ], 
      },
      { 
        testNumber: 2, expectedAssemblyType: AssemblyType.Count,        
        items: [ 
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
        ], 
      },
      {
        testNumber: 3, expectedAssemblyType: AssemblyType.LengthAndCount,        
        items: [ 
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Length, measureType: ItemMeasureType.Length },
        ], 
      },
      {
        testNumber: 4, expectedAssemblyType: AssemblyType.LengthAndCount,        
        items: [ 
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
          { calculationBase: null, measureType: ItemMeasureType.Length },
        ], 
      },
      {
        testNumber: 5, expectedAssemblyType: AssemblyType.LengthAndCount,        
        items: [ 
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
          { calculationBase: null, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Absolute, measureType: ItemMeasureType.Length },
        ], 
      },
      {
        testNumber: 6, expectedAssemblyType: AssemblyType.Count,        
        items: [ 
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Absolute, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Absolute, measureType: ItemMeasureType.Length },
        ], 
      },
      {
        testNumber: 7, expectedAssemblyType: AssemblyType.Length,        
        items: [ 
          { calculationBase: CalculationBaseType.Absolute, measureType: ItemMeasureType.Count },
          { calculationBase: CalculationBaseType.Absolute, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Absolute, measureType: ItemMeasureType.Length },
        ], 
      },
    ].forEach((testCase) => {
      it(`should set the assembly according to the calculation base of the items. Test number: ${testCase.testNumber}`, () => {
        const assembly = mockAssembly(1);
        assembly.assemblyType = undefined;

        let inx = 0;
        assembly.items = testCase.items.map((item) => ({ itemId: (inx++).toString(), calculationBase: item.calculationBase, measureType: item.measureType } as AssemblyItem));

        const mockMapper = TestBed.inject(AssemblyMapperService);
        jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

        const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
        const emits = [];
        effect.loadAssembly$.subscribe((action) => emits.push(action));

        // Act
        const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id' } as any };
        actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));

        // Assert
        expect(emits[0].assembly.assemblyType).toEqual(testCase.expectedAssemblyType);
      });
    });

    it('should dispatch an assembly loaded action containing the assembly with Count item first', () => {
      const assembly = mockAssembly(1);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id'} as any };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));

      // Assert
      expect(emits[0]).toEqual(AssemblyAction.assemblyLoaded({ assembly: assembly }));
    });

    it('should dispatch an assembly loaded action containing the assembly with Length item first', () => {
      const assembly = mockAssembly(2);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id'} as any };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));

      // Assert
      expect(emits[0]).toEqual(AssemblyAction.assemblyLoaded({ assembly: assembly }));
    });

    it('should dispatch a takeoff content loading failure action when failing to load content', () => {
      const mockError = {
        status: 0,
        message: 'A error happened',
      };

      jest.spyOn(assemblyTakeoffService, 'getAssemblyContents').mockReturnValue(throwError(mockError));

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id'} as any };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError as any }));
    });
  });

  describe('loadRecommendedEstimateAssembly$', () => {
    it('should load additional content details from the recommended estimate assembly when a recommended estimate assembly has been selected for takeoff', () => {
      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1', estimateId: 'estimate-id-1', id: 'item-id-1' };
      actions$.next(
        EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
      ));

      // Assert
      expect(passedEstimateId).toBe('estimate-id-1');
      expect(passedItemId).toBe('item-id-1');
    });

    it(`should load additional content details from the recommended estimate assembly 
    when a multiple instance a recommended estimate assembly has been selected for takeoff`, () => {
      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));
      // Act
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1', estimateId: 'estimate-id-1', id: ['item-id-1', 'item-id-2'] };
      actions$.next(
        EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
      ));

      // Assert
      expect(passedEstimateId).toBe('estimate-id-1');
      expect(passedItemId).toBe('item-id-1');
    });

    it(`should set the assembly type to count when assembly items are all count`, () => {
      const assembly = mockAssembly(1);
      assembly.assemblyType = undefined;
      assembly.items[0].measureType = ItemMeasureType.Count;
      assembly.items[1].measureType = ItemMeasureType.Count;
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = {catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(
        EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
      ));

      // Assert
      expect(emits[0].assembly.assemblyType).toEqual(AssemblyType.Count);
    });

    it(`should set the assembly type to length when assembly items are all length`, () => {
      const assembly = mockAssembly(1);
      assembly.assemblyType = undefined;
      assembly.items[0].measureType = ItemMeasureType.Length;
      assembly.items[1].measureType = ItemMeasureType.Length;
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = {catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(
        EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
      ));

      // Assert
      expect(emits[0].assembly.assemblyType).toEqual(AssemblyType.Length);
    });

    it(`should set the assembly type to Length and count when assembly items are length and count`, () => {
      const assembly = mockAssembly(1);
      assembly.assemblyType = undefined;
      assembly.items[0].measureType = ItemMeasureType.Length;
      assembly.items[1].measureType = ItemMeasureType.Count;
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = {catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(
        EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
      ));

      // Assert
      expect(emits[0].assembly.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });

    [
      {         
        testNumber: 1, expectedAssemblyType: AssemblyType.Length,
        items: [ 
          { calculationBase: CalculationBaseType.Length, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Length, measureType: ItemMeasureType.Length },
        ], 
      },
      { 
        testNumber: 2, expectedAssemblyType: AssemblyType.Count,        
        items: [ 
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
        ], 
      },
      {
        testNumber: 3, expectedAssemblyType: AssemblyType.LengthAndCount,        
        items: [ 
          { calculationBase: CalculationBaseType.Count, measureType: ItemMeasureType.Length },
          { calculationBase: CalculationBaseType.Length, measureType: ItemMeasureType.Length },
        ], 
      },
    ].forEach((testCase) => {
      it(`should set the assembly according to the calculation base of the items. Test number: ${testCase.testNumber}`, () => {
        const assembly = mockAssembly(1);
        assembly.assemblyType = undefined;

        let inx = 0;
        assembly.items = testCase.items.map((item) => ({ itemId: (inx++).toString(), calculationBase: item.calculationBase, measureType: item.measureType } as AssemblyItem));

        const mockMapper = TestBed.inject(AssemblyMapperService);
        jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

        const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
        const emits = [];
        effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

        // Act
        const selectedContent = {catalog: 'test-catalog', itemId: 'item-id' };
        actions$.next(
          EstimateAssembliesTakeoffActions.recommendedContentSelected( 
            { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
        ));

        // Assert
        expect(emits[0].assembly.assemblyType).toEqual(testCase.expectedAssemblyType);
      });
    });

    it('should dispatch an assembly loaded action containing the assembly with Count item first', () => {
      const assembly = mockAssembly(1);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = {catalog: 'test-catalog', itemId: 'item-id'};
      actions$.next(
        EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
      ));

      // Assert
      expect(emits[0]).toEqual(AssemblyAction.assemblyLoaded({ assembly: assembly }));
    });

    it(`should dispatch an assembly loaded action setting 
        the annotation group id,
        the count of annotations in the annotation group,
        the length as undefined
        the description as the recommended item desctiption
        containing the assembly with Count item first`, () => {
      const assembly = mockAssembly(1);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = {catalog: 'test-catalog', itemId: 'item-id', itemDescription: "Test Recommended Assembly"};
      actions$.next(
        EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}, {id:'56789'}] } } 
      ));

      // Assert
      expect(emits[0].assembly).toEqual(expect.objectContaining({
          annotationGroupId: '123',
          description: "Test Recommended Assembly",
          count: 2,
          length: undefined,
        }
      ));
    });

    it('should dispatch an assembly loaded action containing the assembly with Length item first', () => {
      const assembly = mockAssembly(2);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      jest.spyOn(mockMapper, 'mapEstimateLineItemToAssembly').mockReturnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = {catalog: 'test-catalog', itemId: 'item-id'};
      actions$.next(
        EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
      ));

      // Assert
      expect(emits[0]).toEqual(AssemblyAction.assemblyLoaded({ assembly: assembly }));
    });

    it('should dispatch a takeoff content loading failure action when failing to load content', () => {
      const mockError = {
        status: 0,
        message: 'A error happened',
      };

      jest.spyOn(assemblyTakeoffService, 'getAssemblyContents').mockReturnValue(throwError(mockError));

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadRecommendedEstimateAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = {catalog: 'test-catalog', itemId: 'item-id'};
      actions$.next(
      EstimateAssembliesTakeoffActions.recommendedContentSelected( 
          { content: selectedContent as any, annotationGroup: <any>{id: '123', annotations: [{id: '12345'}]} } 
      ));

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError as any }));
    });
  });
});
