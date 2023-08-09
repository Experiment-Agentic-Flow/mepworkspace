import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject, of } from 'rxjs';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { HvacTakeoffEffects } from './hvac-takeoff.effects';
import { Catalog, ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffOrchestratorAction } from '@hcworkspace/takeoff/orchestrator/data-access';
import { HvacTakeoffPartialState, HvacTakeoffState, initialState, HVAC_TAKEOFF_FEATURE_KEY } from './hvac-takeoff.reducer';
import {
  getHvacTakeoffState,
  getContentCatalog,
} from './hvac-takeoff.selectors';
import { getSharedTakeoffState, sharedTakeoffReducer } from 'libs/hcui/takeoff/shared/data-access/src/lib/+state/shared-takeoff.reducer';
import { TakeoffMeasureState, takeoffMeasureReducer } from 'libs/hcui/takeoff/shared/data-access/src/lib/+state/takeoff-measure/takeoff-measure.reducer';

describe('HvacTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    let initialState = {} as any;

    TestBed.configureTestingModule({
      providers: [
        HvacTakeoffEffects,
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should create', () => {
    const subject = TestBed.inject(HvacTakeoffEffects);
    expect(subject).toBeTruthy();
  });

  describe('contentLoading$', () => {
    it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$.next(HvacTakeoffAction.contentSelected(<any>{contentItem: selectedContent}));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoading(selectedContent));
    });
  });

  // describe('generateLineItem$', () => {
  //   it('should dispatch a generateLineItem action when content has been committed', () => {
  //     const emits = [];
  //     const effect = TestBed.inject(HvacTakeoffEffects);
  //     const sharedTakeoffFacade = TestBed.inject(SharedTakeoffAction.SharedTakeoffFacade);
  //     sharedTakeoffFacade.updateTakeoffCount(1);

  //     effect.generateLineItem$.subscribe((action) => emits.push(action));
  //     const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
  //     actions$.next(HvacTakeoffAction.contentSelected(<any>{contentItem: selectedContent}));

  //     actions$.next(HvacTakeoffAction.takeoffCommitted());

  //     expect(emits[0]).toEqual(TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: <any>{catalog: 'test-catalog', itemId: 'item-id-1' }}));
  //   });
  // });

  describe('generateLineItem$', () => {
    let storeState: HvacTakeoffPartialState;
    let featureState: HvacTakeoffState = { contentItem: <any>{ catalog: 'catalog' }};
  
    beforeEach(() => {
      storeState = { [HVAC_TAKEOFF_FEATURE_KEY]: featureState };

      actions$ = new ReplaySubject(1);
      let initialState = {} as any;
  
      TestBed.configureTestingModule({
        providers: [
          HvacTakeoffEffects,
          provideMockActions(() => actions$),
          provideMockStore({ initialState }),
        ],
      });
    });

    afterEach(() => {
      TestBed.inject(MockStore).resetSelectors();
    });
  
    it('should dispatch the takeoff orchestrator generateLineItem action', fakeAsync(() => {
      const store = TestBed.inject(Store) as MockStore<HvacTakeoffState>;
      const effect = TestBed.inject(HvacTakeoffEffects);
      const measureFacade = TestBed.inject(SharedTakeoffAction.TakeoffMeasureFacade);
      const takeoffFacade = TestBed.inject(SharedTakeoffAction.SharedTakeoffFacade);
      const measureState: TakeoffMeasureState = { isTakeoffMeasureTypeReadOnly: false, count: undefined, length: undefined, measureType: ItemMeasureType.Count };
      //let takeoffState = getSharedTakeoffState({});
      //takeoffState.measure = measureState;

      const measureStore = TestBed.inject(Store) as MockStore<TakeoffMeasureState>;
      measureStore.setState(measureState);

      measureFacade.countUpdated(1);
      measureFacade.measureTypeSelected(ItemMeasureType.Count);
      takeoffFacade.measureTypeChanged(ItemMeasureType.Count);
      takeoffFacade.updateTakeoffCount(1);

      spyOn(store, 'select').and.callFake((selector) => {
        if (selector === getHvacTakeoffState(storeState)) {
          return of({ contentItem: { itemId: "abc", catalog: 'catalog', itemDescription: 'elbow', quantity: 1 }});
        }
      });

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      actions$.next(HvacTakeoffAction.takeoffCommitted);

      tick(500);

      expect(emits[0]).toEqual(
        jasmine.objectContaining(
          TakeoffOrchestratorAction.generateLineItem({ estimateLineItem: { id: "abc", catalog: <Catalog>'catalog', itemDescription: 'elbow', quantity: 1 }})
        )
      );
    }));
  });

  describe('loadContent$', () => {
    it('should dispatch a takeoffDetailsLoaded action when content has been selected for takeoff', () => {
      const selectedContent = {
        catalog: 'Hvac',
        catalogNumber: 'cat-no',
        itemDescription: 'elbow',
        id: 'itemId',
        measureType: ItemMeasureType.Count,
        manufacturer: 'Trimble',
        itemType: "hvac"
      };

      actions$.next(HvacTakeoffAction.contentSelected(<any>{contentItem: selectedContent}));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffDetailsLoaded({
        details: {
          catalog: 'Hvac',
          catalogNumber: 'cat-no',
          description: 'elbow',
          itemId: 'itemId',
          measureType: ItemMeasureType.Count,
          manufacturer: 'Trimble',
          itemType: "hvac"
        },
      }));
    });

    it('should set measuretype to count if count is an uppercase string', () => {
      const selectedContent = {
        catalog: 'Hvac',
        catalogNumber: 'cat-no',
        itemDescription: 'elbow',
        id: 'itemId',
        measureType: "COunT",
        manufacturer: 'Trimble',
        itemType: "hvac"
      };

      actions$.next(HvacTakeoffAction.contentSelected(<any>{contentItem: selectedContent}));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffDetailsLoaded({
        details: {
          catalog: 'Hvac',
          catalogNumber: 'cat-no',
          description: 'elbow',
          itemId: 'itemId',
          measureType: ItemMeasureType.Count,
          manufacturer: 'Trimble',
          itemType: "hvac"
        },
      }));
    });

    it('should set measuretype to length if length is an uppercase string', () => {
      const selectedContent = {
        catalog: 'Hvac',
        catalogNumber: 'cat-no',
        itemDescription: 'elbow',
        id: 'itemId',
        measureType: "LeNgth",
        manufacturer: 'Trimble',
        itemType: "hvac"
      };

      actions$.next(HvacTakeoffAction.contentSelected(<any>{contentItem: selectedContent}));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffDetailsLoaded({
        details: {
          catalog: 'Hvac',
          catalogNumber: 'cat-no',
          description: 'elbow',
          itemId: 'itemId',
          measureType: ItemMeasureType.Length,
          manufacturer: 'Trimble',
          itemType: "hvac"
        },
      }));
    });
  });
});