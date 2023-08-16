import { TestBed } from '@angular/core/testing';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/core/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as HvacTakeoffAction from './hvac-takeoff.actions';
import { HvacTakeoffEffects } from './hvac-takeoff.effects';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';

describe('HvacTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    let initialState = {} as any;

    TestBed.configureTestingModule({
      providers: [HvacTakeoffEffects, provideMockActions(() => actions$), provideMockStore({ initialState })],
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
      actions$.next(HvacTakeoffAction.contentSelected(<any>{ content: selectedContent }));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoading(selectedContent));
    });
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
        itemType: 'hvac',
      };

      actions$.next(HvacTakeoffAction.contentSelected(<any>{ content: selectedContent }));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'Hvac',
            catalogNumber: 'cat-no',
            description: 'elbow',
            itemId: 'itemId',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
            itemType: 'hvac',
          },
        })
      );
    });

    it('should set measuretype to count if count is an uppercase string', () => {
      const selectedContent = {
        catalog: 'Hvac',
        catalogNumber: 'cat-no',
        itemDescription: 'elbow',
        id: 'itemId',
        measureType: 'COunT',
        manufacturer: 'Trimble',
        itemType: 'hvac',
      };

      actions$.next(HvacTakeoffAction.contentSelected(<any>{ content: selectedContent }));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'Hvac',
            catalogNumber: 'cat-no',
            description: 'elbow',
            itemId: 'itemId',
            measureType: ItemMeasureType.Count,
            manufacturer: 'Trimble',
            itemType: 'hvac',
          },
        })
      );
    });

    it('should set measuretype to length if length is an uppercase string', () => {
      const selectedContent = {
        catalog: 'Hvac',
        catalogNumber: 'cat-no',
        itemDescription: 'elbow',
        id: 'itemId',
        measureType: 'LeNgth',
        manufacturer: 'Trimble',
        itemType: 'hvac',
      };

      actions$.next(HvacTakeoffAction.contentSelected(<any>{ content: selectedContent }));
      const effect = TestBed.inject(HvacTakeoffEffects);
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(
        SharedTakeoffAction.takeoffDetailsLoaded({
          details: {
            catalog: 'Hvac',
            catalogNumber: 'cat-no',
            description: 'elbow',
            itemId: 'itemId',
            measureType: ItemMeasureType.Length,
            manufacturer: 'Trimble',
            itemType: 'hvac',
          },
        })
      );
    });
  });
});
