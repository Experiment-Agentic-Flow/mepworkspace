import { TestBed } from '@angular/core/testing';
import { ContentItem, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import * as SharedTakeoffAction from '@hcworkspace/hcui/takeoff/shared/data-access';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import * as CustomItemsTakeoffAction from './custom-items-takeoff.actions';
import { CustomItemsTakeoffEffects } from './custom-items-takeoff.effects';

describe('CustomItemsTakeoffEffects', () => {
  let actions$: ReplaySubject<Action>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    let initialState = {} as any;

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
    it('should dispatch a contentLoading action when content has been selected for takeoff', () => {
      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id-1' };
      actions$.next(CustomItemsTakeoffAction.customItemSelected(selectedContent));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);
      const emits = [];
      effect.contentLoading$.subscribe((action) => emits.push(action));

      expect(emits[0]).toEqual(SharedTakeoffAction.takeoffContentLoading(selectedContent));
    });
  });

  describe('loadContent$', () => {
    it('should dispatch a content details loaded action with empty ContentItem object', () => {
      const contentDetails = {} as ContentItem;

      const selectedContent = { catalog: 'test-catalog', itemId: 'item-id' };
      actions$.next(CustomItemsTakeoffAction.customItemSelected(selectedContent));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

      // Act
      const emits = [];
      effect.loadContent$.subscribe((action) => emits.push(action));

      // Assert
      expect(emits[0]).toEqual(CustomItemsTakeoffAction.customItemDetailsLoaded({ content: contentDetails as any }));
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
      actions$.next(CustomItemsTakeoffAction.customItemDetailsLoaded({ content: contentDetails as any }));
      const effect = TestBed.inject(CustomItemsTakeoffEffects);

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
});
