import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of, throwError } from 'rxjs';
import { EstimateAssembliesTakeoffEffects } from './estimate-assemblies-takeoff.effects';
import { initialState } from './estimate-assemblies-takeoff.reducer';
import { CoreTakeoffAction } from '@hcworkspace/hcui/takeoff/core/data-access';
import * as EstimateAssembliesTakeoffContainerAction from './containers/estimate-assemblies-takeoff-container/estimate-assemblies-takeoff-container.actions';
import { AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyAction, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { MockService } from 'ng-mocks';
import { Assembly, AssemblyDefinition } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { AssemblyMapperService } from '@hcworkspace/hcui/takeoff/assemblies/util';
import { signal } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('EstimateAssembliesTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;
  let assemblyTakeoffService: AssemblyTakeoffService;
  let assemblyMapperService: AssemblyMapperService;
  let estimatesApi: EstimatesApi;
  let passedEstimateId: string;
  let passedItemId: string;

  beforeEach(() => {
    jest.resetAllMocks();
    actions$ = new ReplaySubject(2);

    assemblyTakeoffService = MockService(AssemblyTakeoffService, {
      getAssemblyDefinition: (estimateId, itemId) => {passedEstimateId = estimateId; passedItemId = itemId; return of({} as any)},
    });

    assemblyMapperService = MockService(AssemblyMapperService, {
      mapDefinitionToAssembly: () => {return ({} as any)},
    });

    estimatesApi = {
      selectedEstimateId: signal('estimate-id-1'),
    } as any;

    TestBed.configureTestingModule({
      providers: [
        EstimateAssembliesTakeoffEffects, provideMockActions(() => actions$), provideMockStore({ initialState }),
        { provide: AssemblyTakeoffService, useValue: assemblyTakeoffService },
        { provide: AssemblyMapperService, useValue: assemblyMapperService },
        { provide: EstimatesApi, useValue: estimatesApi },
      ],
    });
  });

  const mockAssemblyDefinition = (): AssemblyDefinition => ({
    assemblyType: AssemblyType.Length,
    assemblyCategory: undefined,
    catalog: 'test-catalog',
    itemId: 'item-id',
    itemDescription: 'assembly',
    measureType: ItemMeasureType.Count,
    components: [],
  });

  const mockAssembly = (): Assembly => ({
    id: undefined,
    assemblyType: AssemblyType.Length,
    catalog: 'test-catalog',
    itemId: 'item-id',
    description: 'assembly',
    measureType: ItemMeasureType.Count,
    items: [],
  });

  it('should create', () => {
    const subject = TestBed.inject(EstimateAssembliesTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadingAssembly$', () => {
    it('should dispatch a contentLoading action when an assembly has been selected for takeoff', () => {
      const assembly = mockAssemblyDefinition();

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadingAssembly$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(EstimateAssembliesTakeoffContainerAction.assemblySelectedForTakeoff({ assembly }));

      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoading({ catalog: assembly.catalog, itemId: assembly.itemId }));
    });
  });

  describe('loadAssembly$', () => {
    it('should call getAssemblyDefinition with the selected estimate id and assembly item id', () => {
      const assembly = mockAssemblyDefinition();
      assembly.itemId = 'item-id-1';

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(EstimateAssembliesTakeoffContainerAction.assemblySelectedForTakeoff({ assembly }));

      // Assert
      expect(passedEstimateId).toBe('estimate-id-1');
      expect(passedItemId).toBe('item-id-1');
    });

    it('should dispatch an assemblyLoaded action with the mapped assembly', () => {
      const assemblyDefinition = mockAssemblyDefinition();
      const mappedAssembly = mockAssembly();

      jest.spyOn(assemblyTakeoffService, 'getAssemblyDefinition').mockReturnValue(of(assemblyDefinition));
      jest.spyOn(assemblyMapperService, 'mapDefinitionToAssembly').mockReturnValue(mappedAssembly);

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      actions$.next(EstimateAssembliesTakeoffContainerAction.assemblySelectedForTakeoff({ assembly: assemblyDefinition }));

      // Assert
      expect(assemblyMapperService.mapDefinitionToAssembly).toHaveBeenCalledWith(assemblyDefinition);
      expect(emits[0]).toEqual(AssemblyAction.assemblyLoaded({ assembly: mappedAssembly }));
    });

    it('should dispatch a contentLoadingFailure action when getAssemblyDefinition fails', () => {
      const mockError = {
        status: 0,
        message: 'An error happened',
      };

      jest.spyOn(assemblyTakeoffService, 'getAssemblyDefinition').mockReturnValue(throwError(() => mockError));

      const effect = TestBed.inject(EstimateAssembliesTakeoffEffects);
      const emits = [];
      effect.loadAssembly$.subscribe((action) => emits.push(action));

      // Act
      const assembly = mockAssemblyDefinition();
      actions$.next(EstimateAssembliesTakeoffContainerAction.assemblySelectedForTakeoff({ assembly }));

      // Assert
      expect(emits[0]).toEqual(CoreTakeoffAction.contentLoadingFailure({ error: mockError as any }));
    });
  });
});
