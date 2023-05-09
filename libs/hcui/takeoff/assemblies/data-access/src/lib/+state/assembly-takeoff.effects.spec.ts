import { TestBed } from '@angular/core/testing';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { AssemblyTakeoffDataAccessStateServiceInterface } from '../application-services/state.service';
import * as AssemblyTakeoffAction from './assembly-takeoff.actions';
import { AssemblyTakeoffEffects } from './assembly-takeoff.effects';
import { AssemblyTakeoffPartialState, AssemblyTakeoffState } from './assembly-takeoff.reducer';
import * as AssemblyTakeoffQuery from './assembly-takeoff.selectors';

describe('AssemblyTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    let mockStateService = {
      contentProviders$: [],
    };

    let initialState = {} as any;

    TestBed.configureTestingModule({
      providers: [
        AssemblyTakeoffEffects,
        { provide: AssemblyTakeoffDataAccessStateServiceInterface, useFactory: () => mockStateService },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(AssemblyTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('contentLoading$', () => {
    it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$.next(AssemblyTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoading(selectedContent));
    });
  });

  describe('loadContent$', () => {
    it('should load additional content details from the correct provider when content has been selected for takeoff', () => {
      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of({})),
      };

      const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
      mockStateService.contentProviders$ = of([
        expectedProvider,
        { providerKey: 'other-provider', getContentDetails: () => undefined },
      ] as any);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$.next(AssemblyTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      // Act
      effect.loadContent$.subscribe();

      // Assert
      expect(expectedProvider.getContentDetails).toHaveBeenCalled();
    });

    it('should dispatch a content details loaded action containing the loaded details', () => {
      const contentDetails = {
        catalog: 'test-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
      };

      const expectedProvider = {
        providerKey: 'test-catalog',
        getContentDetails: () => of(contentDetails),
      };

      const mockStateService = TestBed.inject(AssemblyTakeoffDataAccessStateServiceInterface);
      mockStateService.contentProviders$ = of([expectedProvider] as any);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(AssemblyTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      // Act
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits[0]).toEqual(AssemblyTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
    });
  });

  describe('takeoffDetails$', () => {
    it('should map content details loaded action into takeoff details loaded action', () => {
      const contentDetails = {
        catalog: 'test-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
      };
      actions$.next(AssemblyTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.takeoffDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'test-catalog',
            itemId: 'item-id',
            catalogNumber: 'cat-no',
            description: 'assembly',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          } as any,
        })
      );
    });
  });

  describe('assemblyDetails$', () => {
    it('should map content details loaded action into assembly details loaded action', () => {
      const contentDetails = {
        assemblyType: AssemblyType.LengthAndCount,
      };
      actions$.next(AssemblyTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.assemblyDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        AssemblyTakeoffAction.assemblyDetailsLoaded({
          details: {
            assemblyType: AssemblyType.LengthAndCount,
            assemblyItems: undefined,
          },
        })
      );
    });
  });

  describe('generateLineItem$', () => {
    it('should dispatch the takeoff orchestrator generateLineItem action', () => {
      const store = TestBed.inject(Store) as MockStore<AssemblyTakeoffPartialState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === AssemblyTakeoffQuery.getAssemblyTakeoffState) {
          return of({} as AssemblyTakeoffState);
        }
      });
      actions$.next(AssemblyTakeoffAction.takeoffCommitted);
      const effect = TestBed.inject(AssemblyTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.generateLineItem({} as any)));
    });
  });
});
