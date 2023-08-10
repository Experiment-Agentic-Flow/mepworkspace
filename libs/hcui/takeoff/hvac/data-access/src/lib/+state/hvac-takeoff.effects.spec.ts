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
import { HvacTakeoffDataAccessStateService } from '../application-services/state.service';
import * as cloneDeep from 'lodash/cloneDeep';

describe('HvacTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    let initialState = {} as any;

    TestBed.configureTestingModule({
      providers: [
        HvacTakeoffDataAccessStateService,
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
      actions$.next(HvacTakeoffAction.contentSelected(selectedContent));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoading(selectedContent));
    });
  });


  describe('generateLineItem$', () => {
    it('should dispatch the takeoff orchestrator generateLineItem action with partial line details', () => {
      const takeoffState = {
        ...cloneDeep(initialState),
        catalog: 'catalog',
      } as HvacTakeoffState;

      const storeMock = TestBed.inject(MockStore);
      storeMock.overrideSelector(getHvacTakeoffState, takeoffState);

      actions$.next(HvacTakeoffAction.takeoffCommitted);
      const effect = TestBed.inject(HvacTakeoffEffects);

      const emits = [];
      effect.generateLineItem$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        jasmine.objectContaining(
          TakeoffOrchestratorAction.generateLineItem({
            estimateLineItem: {
              catalog: 'catalog'
            },
          } as any)
        )
      );
    });
  });

  describe('loadContent$', () => {
    [HvacTakeoffAction.contentSelected].forEach((testCaseAction) => {
      it('should load additional content details from the correct provider when content has been selected for takeoff', () => {
        const expectedProvider = {
          providerKey: 'test-catalog',
          getContentDetails: jasmine.createSpy('getContentDetails').and.returnValue(of({})),
        };

        const mockStateService = TestBed.inject(HvacTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([
          expectedProvider,
          { providerKey: 'other-provider', getContentDetails: () => undefined },
        ] as any);

        const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
        actions$.next(testCaseAction(selectedContent));
        const effect = TestBed.inject(HvacTakeoffEffects);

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

        const mockStateService = TestBed.inject(HvacTakeoffDataAccessStateService);
        mockStateService.contentProviders$ = of([expectedProvider] as any);

        const selectedContent = { catalog: 'item-catalog', itemId: 'item-id' };
        actions$.next(testCaseAction(selectedContent));
        const effect = TestBed.inject(HvacTakeoffEffects);

        // Act
        const emits = [];
        effect.loadContent$.subscribe((action) => emits.push(action));

        // Assert
        expect(emits[0]).toEqual(HvacTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      });
    })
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
      actions$.next(HvacTakeoffAction.contentDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(HvacTakeoffEffects);

      const emits = [];
      effect.takeoffDetails$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'item-catalog',
            itemId: 'item-id',
            description: 'description',
            measureType: ItemMeasureType.Count,
          } as any,
        })
      );
    });
  });
});