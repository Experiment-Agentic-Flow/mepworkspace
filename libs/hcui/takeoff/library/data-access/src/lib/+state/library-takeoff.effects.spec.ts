import { TestBed } from '@angular/core/testing';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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

  describe('contentLoading$', () => {
    it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$.next(LibraryTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(LibraryTakeoffEffects);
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

      const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
      mockStateService.contentProviders$ = of([
        expectedProvider,
        { providerKey: 'other-provider', getContentDetails: () => undefined },
      ] as any);

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$.next(LibraryTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      // Act
      effect.loadContent$.subscribe();

      // Assert
      expect(expectedProvider.getContentDetails).toHaveBeenCalled();
    });

    it('should dispatch a content details loaded action containing the loaded details', () => {
      const contentDetails = {
        catalog: 'item-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'component',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
      };

      const expectedProvider = {
        providerKey: 'item-catalog',
        getContentDetails: () => of(contentDetails),
      };

      const mockStateService = TestBed.inject(LibraryTakeoffDataAccessStateService);
      mockStateService.contentProviders$ = of([expectedProvider] as any);

      const selectedContent = { catalog: 'item-catalog', itemId: 'item-id' };
      actions$.next(LibraryTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      // Act
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits[0]).toEqual(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
    });
  });

  describe('availableSizes$', () => {
    it('should dispatch sizes loaded action containing all of the available sizes', () => {
      const contentDetails = {
        availableSizes: [{ size: 'size-a' }, { size: 'size-b' }],
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.availableSizes$.subscribe((action) => emits.push(action));

      expect(emits).toEqual(
        jasmine.arrayContaining([LibraryTakeoffAction.availableSizesLoaded({ sizes: ['size-a', 'size-b'] })])
      );
    });

    it('should dispatch the sizes loaded action containing the single size specified', () => {
      const contentDetails = {
        size: 'size-a',
        availableSizes: undefined,
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.availableSizes$.subscribe((action) => emits.push(action));

      expect(emits).toEqual(
        jasmine.arrayContaining([LibraryTakeoffAction.availableSizesLoaded({ sizes: ['size-a'] })])
      );
    });

    it('should dispatch the sizes loaded action containg an empty array when no size is provided', () => {
      const contentDetails = {
        size: ' ',
        availableSizes: undefined,
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.availableSizes$.subscribe((action) => emits.push(action));

      expect(emits).toEqual(jasmine.arrayContaining([LibraryTakeoffAction.availableSizesLoaded({ sizes: [] })]));
    });
  });

  describe('takeoffDetails$', () => {
    it('should map content details loaded action into takeoff details loaded action', () => {
      const contentDetails = {
        catalog: 'item-catalog',
        itemId: 'item-id',
        catalogNumber: 'cat-no',
        itemDescription: 'description',
        itemType: 'item-type',
        measureType: ItemMeasureType.Count,
        manufacturerName: 'Trimble',
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.takeoffDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'item-catalog',
            itemId: 'item-id',
            catalogNumber: 'cat-no',
            description: 'description',
            itemType: 'item-type',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          } as any,
        })
      );
    });
  });

  describe('pricingDetails$', () => {
    it('should map content details loaded action into takeoff price loaded action', () => {
      const contentDetails = {
        unitPrice: 1.12,
        priceQuantity: 100,
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.pricingDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffPriceLoaded({
          price: 1.12,
          priceQuantity: 100,
        })
      );
    });
  });

  describe('laborDetails$', () => {
    it('should map content details loaded action into takeoff labor loaded action', () => {
      const contentDetails = {
        laborHours: 1.123,
        laborQuantity: 100,
      };
      actions$.next(LibraryTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.laborDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffLaborLoaded({
          labor: 1.123,
          laborQuantity: 100,
        })
      );
    });
  });

  describe('generateLineItem$', () => {
    it('should dispatch the takeoff orchestrator generateLineItem action', () => {
      const store = TestBed.inject(Store) as MockStore<LibraryTakeoffPartialState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === LibraryTakeoffQuery.getLibraryTakeoffState) {
          return of({} as LibraryTakeoffState);
        }
      });
      actions$.next(LibraryTakeoffAction.takeoffCommitted);
      const effect = TestBed.inject(LibraryTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(jasmine.objectContaining(TakeoffOrchestratorAction.generateLineItem({} as any)));
    });
  });
});
