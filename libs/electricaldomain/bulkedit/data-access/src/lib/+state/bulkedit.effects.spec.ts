import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';
import { Observable, Subscription } from 'rxjs';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEffects } from './bulkedit.effects';
import { WebViewService } from '@hcworkspace/electricaldomain/common/data-access';
import { ApplyResponseForMultipleCables, DisplayableViewLoad } from './bulkedit.models';

describe('BulkEditEffects', () => {
  let actions: Observable<Action>;
  let effects: BulkEditEffects;
  let webViewService: WebViewService;
  let subscription: Subscription;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        BulkEditEffects,
        provideMockActions(() => actions),
        provideMockStore(),
        { provide: WebViewService, useValue: { postMessage: jest.fn() } },
      ],
    });

    effects = TestBed.inject(BulkEditEffects);
    webViewService = TestBed.inject(WebViewService);
  });

  afterEach(() => {
    subscription?.unsubscribe();
  });

  describe('init$', () => {
    it('should work', () => {
      actions = hot('-a-|', { a: BulkEditActions.initBulkEdit() });

      const expected = hot('-a-|', { a: BulkEditActions.loadBulkEditSuccess({ bulkEdit: [] }) });

      expect(effects.init$).toBeObservable(expected);
    });
  });

  describe('batchApplyCablesSuccess$', () => {
    it('should dispatch emitBulkCableTriggeredEvents with eventIds on success', () => {
      const response: ApplyResponseForMultipleCables = {
        success: true,
        messages: [],
        warningsByCableId: {},
        errorsByCableId: {},
        updatedCableIds: ['cable-1'],
        failedCableIds: [],
        eventIds: ['event-id-1', 'event-id-2'],
      };
      const action = BulkEditActions.batchApplyCablesSuccess({ response });
      const outcome = BulkEditActions.emitBulkCableTriggeredEvents({ eventIds: response.eventIds });
      const expected = cold('b', { b: outcome });

      actions = hot('a', { a: action });

      expect(effects.batchApplyCablesSuccess$).toBeObservable(expected);
    });

    it('should dispatch emitBulkCableTriggeredEvents with empty array when eventIds is undefined', () => {
      const response = {
        success: true,
        messages: [],
        warningsByCableId: {},
        errorsByCableId: {},
        updatedCableIds: [],
        failedCableIds: [],
        eventIds: undefined as unknown as string[],
      };
      const action = BulkEditActions.batchApplyCablesSuccess({ response });
      const outcome = BulkEditActions.emitBulkCableTriggeredEvents({ eventIds: [] });
      const expected = cold('b', { b: outcome });

      actions = hot('a', { a: action });

      expect(effects.batchApplyCablesSuccess$).toBeObservable(expected);
    });

    it('should NOT dispatch emitBulkCableTriggeredEvents on failure', () => {
      const action = BulkEditActions.batchApplyCablesFailure({ error: 'some error' });
      actions = hot('a', { a: action });

      // batchApplyCablesSuccess$ only listens to batchApplyCablesSuccess, so it should produce nothing
      const expected = hot('-');
      expect(effects.batchApplyCablesSuccess$).toBeObservable(expected);
    });
  });

  describe('emitBulkCableTriggeredEvents$', () => {
    it('should dispatch emitBulkCableTriggeredEventsSuccess', () => {
      const action = BulkEditActions.emitBulkCableTriggeredEvents({ eventIds: ['event-id-1'] });
      const outcome = BulkEditActions.emitBulkCableTriggeredEventsSuccess();
      const expected = cold('b', { b: outcome });

      actions = hot('a', { a: action });

      expect(effects.emitBulkCableTriggeredEvents$).toBeObservable(expected);
    });

    it('should call postMessage with eventsTriggered type and eventIds', () => {
      const action = BulkEditActions.emitBulkCableTriggeredEvents({ eventIds: ['event-id-1', 'event-id-2'] });
      const postMessage = jest.spyOn(webViewService, 'postMessage');
      const outcome = BulkEditActions.emitBulkCableTriggeredEventsSuccess();
      const expected = cold('b', { b: outcome });

      actions = hot('a', { a: action });

      expect(effects.emitBulkCableTriggeredEvents$).toBeObservable(expected);
      expect(postMessage).toHaveBeenCalledWith({
        type: 'eventsTriggered',
        data: { eventIds: action.eventIds },
      });
    });
  });

  describe('getBulkLoads$', () => {
    it('should dispatch getBulkLoadsSuccess when service returns loads', () => {
      // Arrange
      const loads: DisplayableViewLoad[] = [{ id: 'load-1', name: 'Load 1' } as DisplayableViewLoad];
      const action = BulkEditActions.getBulkLoads({ projectId: 'proj-1' });
      const outcome = BulkEditActions.getBulkLoadsSuccess({ loads });

      actions = hot('a', { a: action });
      const response = cold('-b|', { b: loads });
      jest.spyOn(bulkEditService, 'getBulkLoads').mockReturnValue(response);

      // Assert
      expect(effects.getBulkLoads$).toBeObservable(cold('-b', { b: outcome }));
    });

    it('should dispatch getBulkLoadsFailure when service throws', () => {
      // Arrange
      const error = new Error('network error');
      const action = BulkEditActions.getBulkLoads({ projectId: 'proj-1' });
      const outcome = BulkEditActions.getBulkLoadsFailure({ error });

      actions = hot('a', { a: action });
      const response = cold('-#|', {}, error);
      jest.spyOn(bulkEditService, 'getBulkLoads').mockReturnValue(response);

      // Assert
      expect(effects.getBulkLoads$).toBeObservable(cold('-b', { b: outcome }));
    });
  });
});
