import { TestBed } from '@angular/core/testing';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { LibraryTakeoffDataAccessStateService } from '../application-services/state.service';
import * as LibraryTakeoffAction from './library-takeoff.actions';
import { LibraryTakeoffEffects } from './library-takeoff.effects';
import { LibraryTakeoffPartialState, LibraryTakeoffState } from './library-takeoff.reducer';
import * as LibraryTakeoffQuery from './library-takeoff.selectors';

describe('LibraryTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    let mockStateService = {
      contentProviders$: [],
    };

    let initialState = {
      material: '',
      itemSize: '',
      availableSizes: [],
    } as any;

    TestBed.configureTestingModule({
      providers: [
        LibraryTakeoffEffects,
        { provide: LibraryTakeoffDataAccessStateService, useFactory: () => mockStateService },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(LibraryTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadDetails$', () => {
    describe('Content Provider Lookup', () => {
      it('should load details from the content provider that matches the content that was selected', () => {
        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };

        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: (): any => {},
        };

        const getContentDetailsSpy = spyOn(expectedProvider, 'getContentDetails').and.returnValue(of({}));
        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([
          expectedProvider,
          { providerKey: 'other-provider', getContentDetails: () => undefined },
        ] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);
        effect.loadDetails$.subscribe();

        expect(getContentDetailsSpy).toHaveBeenCalledTimes(1);
      });

      it('should not load details if the Catalog is Assemblies', () => {
        const selectedContent = { catalog: 'Assemblies', itemId: 'item-id-1' };

        const expectedProvider = {
          providerKey: 'Assemblies',
          getContentDetails: (): any => {},
        };

        const getContentDetailsSpy = spyOn(expectedProvider, 'getContentDetails').and.returnValue(of({}));
        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([
          expectedProvider,
          { providerKey: 'other-provider', getContentDetails: () => undefined },
        ] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);
        effect.loadDetails$.subscribe();

        expect(getContentDetailsSpy).not.toHaveBeenCalled();
      });
    });

    describe('Dispatched Actions', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      const provider = {
        providerKey: 'test-catalog',
        getContentDetails: (): any => {},
      };

      it('should dispatch takeoffDetailsLoaded action with the item details', () => {
        const itemDetails = {
          catalog: 'test-catalog',
          catalogNumber: 'cat-no',
          itemDescription: 'desc',
          itemId: 'item-id-1',
          itemType: 'item-type',
          measureType: 'count',
          manufacturerName: 'manu',
        };
        spyOn(provider, 'getContentDetails').and.returnValue(of(itemDetails));
        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([provider] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        const emits = [];
        effect.loadDetails$.subscribe((action) => emits.push(action));

        expect(emits).toEqual(
          jasmine.arrayContaining([
            SharedTakeoffAction.takeoffDetailsLoaded({
              takeoff: <any>{
                catalog: 'test-catalog',
                catalogNumber: 'cat-no',
                description: 'desc',
                itemId: 'item-id-1',
                itemType: 'item-type',
                measureType: 'count',
                manufacturer: 'manu',
              },
            }),
          ])
        );
      });

      it('should dispatch sizes loaded action containing all of the available sizes', () => {
        const itemDetails = {
          availableSizes: [{ size: 'size-a' }, { size: 'size-b' }],
        };
        spyOn(provider, 'getContentDetails').and.returnValue(of(itemDetails));

        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([provider] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        const emits = [];
        effect.loadDetails$.subscribe((action) => emits.push(action));

        expect(emits).toEqual(
          jasmine.arrayContaining([LibraryTakeoffAction.availableSizesLoaded({ sizes: ['size-a', 'size-b'] })])
        );
      });

      it('should dispatch the sizes loaded action containing the single size specified', () => {
        const itemDetails = {
          size: 'size-a',
          availableSizes: undefined,
        };
        spyOn(provider, 'getContentDetails').and.returnValue(of(itemDetails));

        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([provider] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        const emits = [];
        effect.loadDetails$.subscribe((action) => emits.push(action));

        expect(emits).toEqual(
          jasmine.arrayContaining([LibraryTakeoffAction.availableSizesLoaded({ sizes: ['size-a'] })])
        );
      });

      it('should dispatch the sizes loaded action if no size is specified', () => {
        const itemDetails = {
          size: ' ',
          availableSizes: undefined,
        };
        spyOn(provider, 'getContentDetails').and.returnValue(of(itemDetails));

        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([provider] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        const emits = [];
        effect.loadDetails$.subscribe((action) => emits.push(action));

        expect(emits).toEqual(jasmine.arrayContaining([LibraryTakeoffAction.availableSizesLoaded({ sizes: [] })]));
      });

      it('should dispatch the price loaded action containing the unit price and price quantity', () => {
        const itemDetails = {
          unitPrice: 12.45,
          priceQuantity: 7,
        };
        spyOn(provider, 'getContentDetails').and.returnValue(of(itemDetails));

        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([provider] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        const emits = [];
        effect.loadDetails$.subscribe((action) => emits.push(action));

        expect(emits[2]).toEqual(
          jasmine.objectContaining(SharedTakeoffAction.takeoffPriceLoaded(<any>{ price: 12.45, priceQuantity: 7 }))
        );
      });

      it('should dispatch the labor loaded action containing the labor and labor unit', () => {
        const itemDetails = {
          laborHours: 12.45,
          laborQuantity: 7,
        };
        spyOn(provider, 'getContentDetails').and.returnValue(of(itemDetails));

        const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([provider] as any);

        actions$.next(SharedTakeoffAction.contentSelected(selectedContent));
        const effect = TestBed.inject(LibraryTakeoffEffects);

        const emits = [];
        effect.loadDetails$.subscribe((action) => emits.push(action));

        expect(emits[3]).toEqual(
          jasmine.objectContaining(SharedTakeoffAction.takeoffLaborLoaded(<any>{ labor: 12.45, laborUnit: 7 }))
        );
      });
    });
  });

  describe('generateLineItem$', () => {
    it('should dispatch the takeoff orchestrator generateLineItem action', () => {
      const store = TestBed.inject(Store) as MockStore<LibraryTakeoffPartialState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === LibraryTakeoffQuery.getLibraryTakeoffState) {
          return of({} as LibraryTakeoffState);
        }
      })
      actions$.next(LibraryTakeoffAction.takeoffCommitted);
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.generateLineItem({} as any)));
    });
  });
});
