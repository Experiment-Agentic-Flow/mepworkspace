import { TestBed } from '@angular/core/testing';
import { Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffEffects } from './custom-items-takeoff.effects';
import { CustomItemsTakeoffState } from './custom-items-takeoff.reducer';
import * as CustomItemsTakeoffQuery from './custom-items-takeoff.selectors';

describe('CustomItemsTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    let initialState = {
      contentCatalog: '',
      contentSize: '',
      isDisplayTakeoffCustomItemPanel: false,
      isDisplayCreateCustomItemPanel: false,
    } as CustomItemsTakeoffState;

    TestBed.configureTestingModule({
      providers: [CustomItemsTakeoffEffects, provideMockActions(() => actions$), provideMockStore({ initialState })],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(CustomItemsTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('contentLoading$', () => {
    it('should dispatch a SharedTakeoffActions.takeoffContentLoading action when content has been selected for takeoff', () => {
      const content = {
        catalog: Catalog.Custom,
        itemId: 'itemId',
      } as EstimateLineItem;

      actions$.next(CustomItemsTakeoffAction.contentSelected({ content }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffContentLoading({ catalog: content.catalog, itemId: content.itemId })
      );
    });
  });

  describe('loadContent$', () => {
    it('should dispatch a SharedTakeoffActions.takeoffDetailsLoaded action with mapped content details form action EstimateLineItem object', () => {
      const content = {
        catalog: Catalog.Custom,
        itemId: 'itemId',
        catalogNumber: 'cat-no',
        itemDescription: 'assembly',
        measureType: ItemMeasureType.Count,
        manufacturer: 'Trimble',
      } as EstimateLineItem;

      actions$.next(CustomItemsTakeoffAction.contentSelected({ content }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'Custom',
            catalogNumber: 'cat-no',
            description: 'assembly',
            itemId: 'itemId',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
          },
        })
      );
    });
  });

  describe('createCustomItem$', () => {
    it('should dispatch a SharedTakeoffActions.takeoffContentLoading action when create new custom item', () => {
      actions$.next(CustomItemsTakeoffAction.createCustomItem());
      const effect = TestBed.inject(CustomItemsTakeoffEffects);
      const emits = [];
      effect.createCustomItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoading({ catalog: Catalog.Custom, itemId: '' }));
    });
  });

  describe('loadContentCreateCustomItem$', () => {
    it('should dispatch a SharedTakeoffActions.takeoffDetailsLoaded action with the default values', () => {
      actions$.next(CustomItemsTakeoffAction.createCustomItem());
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.loadContentCreateCustomItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'Custom',
            catalogNumber: '',
            description: '',
            itemId: '',
            measureType: ItemMeasureType.Count,
            manufacturer: '',
          },
        })
      );
    });
  });

  describe('pricingDetails$', () => {
    it('should map content details loaded action into takeoff price loaded action', () => {
      const content = {
        unitPrice: 1.12,
        priceQuantity: 100,
      } as EstimateLineItem;
      actions$.next(CustomItemsTakeoffAction.contentSelected({ content }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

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
      const content = {
        labor: 1.123,
        laborQuantity: 100,
      } as EstimateLineItem;
      actions$.next(CustomItemsTakeoffAction.contentSelected({ content }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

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
      const store = TestBed.inject(Store) as MockStore<CustomItemsTakeoffState>;
      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === CustomItemsTakeoffQuery.getCustomItemsTakeoffState) {
          return of({ contentCatalog: 'cat 123', contentSize: '' } as CustomItemsTakeoffState);
        }
      });
      actions$.next(CustomItemsTakeoffAction.takeoffCommitted);
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        jasmine.objectContaining(
          TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: { catalogNumber: 'cat 123', sizeString: '' } })
        )
      );
    });
  });
});
