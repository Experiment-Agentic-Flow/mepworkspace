import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of, throwError } from 'rxjs';
import { EstimateAssembliesTakeoffEffects } from './estimate-assemblies-takeoff.effects';
import { initialState } from './estimate-assemblies-takeoff.reducer';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as EstimateAssembliesTakeoffContainerAction from 'libs/hcui/takeoff/estimate-assemblies/data-access/src/lib/+state/containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.actions';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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
      spyOn(mockMapper, 'mapEstimateLineItemToAssembly').and.returnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id' } as any };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));
      
      // Assert
      console.log(emits[0].assembly);
      expect(emits[0].assembly.assemblyType).toEqual(AssemblyType.Count);
    });

    it(`should set the assembly type to length when assembly items are all length`, () => {
      const assembly = mockAssembly(1);
      assembly.assemblyType = undefined;
      assembly.items[0].measureType = ItemMeasureType.Length;
      assembly.items[1].measureType = ItemMeasureType.Length;
      const mockMapper = TestBed.inject(AssemblyMapperService);
      spyOn(mockMapper, 'mapEstimateLineItemToAssembly').and.returnValue(assembly);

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
      spyOn(mockMapper, 'mapEstimateLineItemToAssembly').and.returnValue(assembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const selectedContent = { content: {catalog: 'test-catalog', itemId: 'item-id' } as any };
      actions$.next(EstimateAssembliesTakeoffContainerAction.contentSelected(selectedContent));
      
      // Assert
      console.log(emits[0].assembly);
      expect(emits[0].assembly.assemblyType).toEqual(AssemblyType.LengthAndCount);
    });
    
    it('should dispatch an assembly loaded action containing the assembly with Count item first', () => {
      const assembly = mockAssembly(1);
      const mockMapper = TestBed.inject(AssemblyMapperService);
      spyOn(mockMapper, 'mapEstimateLineItemToAssembly').and.returnValue(assembly);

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
      spyOn(mockMapper, 'mapEstimateLineItemToAssembly').and.returnValue(assembly);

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

      spyOn(assemblyTakeoffService, 'getAssemblyContents').and.returnValue(throwError(mockError));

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
});
