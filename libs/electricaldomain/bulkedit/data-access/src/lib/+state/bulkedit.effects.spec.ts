import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action } from '@ngrx/store';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { firstValueFrom, Observable, of, Subscription } from 'rxjs';

import * as BulkEditActions from './bulkedit.actions';
import { BulkEditEffects } from './bulkedit.effects';
import { BulkEditService } from '../services/bulkedit-service';
import { BulkEditExtraInfoProviderService } from '../services/bulkedit-extraInfo-provider-service';
import { ApplyResponseForMultipleProtectiveDevices, DisplayableDeviceCombination } from './bulkedit.models';
import { WebViewService } from '@hcworkspace/electricaldomain/common/data-access';
import { ApplyResponseForMultipleCables, DisplayableViewLoad } from './bulkedit.models';

describe('BulkEditEffects', () => {
  let actions: Observable<Action>;
  let effects: BulkEditEffects;
  let bulkEditServiceMock: jest.Mocked<Pick<BulkEditService, 'batchApplyProtectiveDevices' | 'getBulkLoads'>>;
  let bulkEditExtraInfoProviderServiceMock: jest.Mocked<Pick<BulkEditExtraInfoProviderService, 'requestExtraInfo'>>;
  let webViewServiceMock: jest.Mocked<Pick<WebViewService, 'postMessage'>>;
  let subscription: Subscription;

  const createApplyResponse = (overrides: Partial<ApplyResponseForMultipleProtectiveDevices> = {}): ApplyResponseForMultipleProtectiveDevices => ({
    success: true,
    errors: [],
    eventIds: [],
    warningsByProtectiveDeviceId: {},
    errorsByProtectiveDeviceId: {},
    updatedProtectiveDeviceIds: [],
    failedProtectiveDeviceIds: [],
    ...overrides,
  });

  beforeEach(() => {
    jest.resetAllMocks();

    bulkEditServiceMock = {
      batchApplyProtectiveDevices: jest.fn(),
      getBulkLoads: jest.fn(),
    };

    bulkEditExtraInfoProviderServiceMock = {
      requestExtraInfo: jest.fn(),
    };

    webViewServiceMock = {
      postMessage: jest.fn(),
    };

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        BulkEditEffects,
        provideMockActions(() => actions),
        provideMockStore(),
        { provide: BulkEditService, useValue: bulkEditServiceMock },
        { provide: BulkEditExtraInfoProviderService, useValue: bulkEditExtraInfoProviderServiceMock },
        { provide: WebViewService, useValue: webViewServiceMock },
      ],
    });

    effects = TestBed.inject(BulkEditEffects);
    webViewServiceMock = TestBed.inject(WebViewService) as jest.Mocked<WebViewService>;
  });

  afterEach(() => {
    subscription?.unsubscribe();
  });
  
  it('should work', () => {
    actions = hot('-a-|', { a: BulkEditActions.initBulkEdit() });

    const expected = hot('-a-|', { a: BulkEditActions.loadBulkEditSuccess({ bulkEdit: [] }) });

      expect(effects.init$).toBeObservable(expected);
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
      const outcome = BulkEditActions.emitBulkCableTriggeredEventsSuccess();
      const expected = cold('b', { b: outcome });
      const postMessage = jest.spyOn(webViewServiceMock, 'postMessage');
      const webViewMessage = {
        type: 'eventsTriggered',
        data: { eventIds: action.eventIds },
      };

      actions = hot('a', { a: action });

      expect(effects.emitBulkCableTriggeredEvents$).toBeObservable(expected);
      subscription = effects.emitBulkCableTriggeredEvents$.subscribe(() => {
        expect(postMessage).toHaveBeenCalledWith(webViewMessage);
      });
    });
  });

  describe('batchApplyProtectiveDevices$', () => {
    const projectId = 'proj-1';
    const proposedStates: DisplayableDeviceCombination[] = [
      { ownerId: 'owner-1', locationId: 'loc-1', ocpd: null, rcd: null, afdd: null },
    ];

    it('should dispatch batchApplyProtectiveDevicesSuccess when service call succeeds', () => {
      // Arrange
      const response = createApplyResponse({ updatedProtectiveDeviceIds: ['id-1'] });
      bulkEditServiceMock.batchApplyProtectiveDevices.mockReturnValue(cold('-b|', { b: response }));
      actions = hot('-a-', { a: BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates }) });

      // Act & Assert
      const expected = hot('--b-', {
        b: BulkEditActions.batchApplyProtectiveDevicesSuccess({ response }),
      });
      expect(effects.batchApplyProtectiveDevices$).toBeObservable(expected);
    });

    it('should dispatch batchApplyProtectiveDevicesFailure when service call fails', () => {
      // Arrange
      const error = new Error('Network error');
      bulkEditServiceMock.batchApplyProtectiveDevices.mockReturnValue(cold('-#|', {}, error));
      actions = hot('-a-', { a: BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates }) });

      // Act & Assert
      const expected = hot('--b-', { b: BulkEditActions.batchApplyProtectiveDevicesFailure({ error }) });
      expect(effects.batchApplyProtectiveDevices$).toBeObservable(expected);
    });

    it('should use exhaustMap — ignore a second dispatch while first is in flight', () => {
      // Arrange
      const response = createApplyResponse();
      bulkEditServiceMock.batchApplyProtectiveDevices.mockReturnValue(cold('--b|', { b: response }));
      const applyAction = BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates });
      // Emit two actions before the first service call completes
      actions = hot('-aa-', { a: applyAction });

      // Act & Assert — only one success emitted (second action was ignored)
      const expected = hot('---b-', {
        b: BulkEditActions.batchApplyProtectiveDevicesSuccess({ response }),
      });
      expect(effects.batchApplyProtectiveDevices$).toBeObservable(expected);
    });

  
    it('should call batchApplyProtectiveDevices with the correct projectId and proposedStates', async () => {
      // Arrange
      const response = createApplyResponse();
      bulkEditServiceMock.batchApplyProtectiveDevices.mockReturnValue(of(response));
      actions = of(BulkEditActions.batchApplyProtectiveDevices({ projectId, proposedStates }));

      // Act
      await firstValueFrom(effects.batchApplyProtectiveDevices$);

      // Assert
      expect(bulkEditServiceMock.batchApplyProtectiveDevices).toHaveBeenCalledWith(projectId, proposedStates);
    });
  });

  

  describe('batchApplyProtectiveDevicesSuccess$', () => {
    it('should dispatch emitProtectiveDeviceTriggeredEvents from the apply response', () => {
      const response = createApplyResponse({ eventIds: ['evt-1', 'evt-2'] });
      actions = hot('-a-', { a: BulkEditActions.batchApplyProtectiveDevicesSuccess({ response }) });

      const expected = hot('-b-', {
        b: BulkEditActions.emitProtectiveDeviceTriggeredEvents({ eventIds: response.eventIds }),
      });

      expect(effects.batchApplyProtectiveDevicesSuccess$).toBeObservable(expected);
    });

    it('should dispatch emitProtectiveDeviceTriggeredEvents with empty array when eventIds is undefined', () => {
      const response = createApplyResponse({ eventIds: undefined });
      actions = hot('-a-', { a: BulkEditActions.batchApplyProtectiveDevicesSuccess({ response }) });

      const expected = hot('-b-', {
        b: BulkEditActions.emitProtectiveDeviceTriggeredEvents({ eventIds: [] }),
      });

      expect(effects.batchApplyProtectiveDevicesSuccess$).toBeObservable(expected);
    });
  });

  describe('emitProtectiveDeviceTriggeredEvents$', () => {
    it('should post the eventsTriggered webview message and dispatch success', async () => {
      const eventIds = ['evt-1', 'evt-2'];
      actions = of(BulkEditActions.emitProtectiveDeviceTriggeredEvents({ eventIds }));

      await firstValueFrom(effects.emitProtectiveDeviceTriggeredEvents$);

      expect(webViewServiceMock.postMessage).toHaveBeenCalledWith({
        type: 'eventsTriggered',
        data: {
          eventIds,
        },
      });
    });

    it('should dispatch emitProtectiveDeviceTriggeredEventsSuccess', () => {
      const eventIds = ['evt-1'];
      actions = hot('-a-', { a: BulkEditActions.emitProtectiveDeviceTriggeredEvents({ eventIds }) });

      const expected = hot('-b-', {
        b: BulkEditActions.emitProtectiveDeviceTriggeredEventsSuccess(),
      });

      expect(effects.emitProtectiveDeviceTriggeredEvents$).toBeObservable(expected);
    });
  });

  describe('getBulkLoads$', () => {
    it('should dispatch getBulkLoadsSuccess when service returns loads', () => {
      // Arrange
      const loads: DisplayableViewLoad[] = [{ id: 'load-1', name: 'Load 1' } as DisplayableViewLoad];
      const action = BulkEditActions.getBulkLoads({ projectId: 'proj-1' });
      const waitAction = BulkEditActions.waitForExtraInfo({ discriminator: 'load' });
      const outcome = BulkEditActions.getBulkLoadsSuccess({ loads });

      actions = hot('a', { a: action });
      const response = cold('-b|', { b: loads });
      bulkEditServiceMock.getBulkLoads.mockReturnValue(response);

      // Assert
      expect(effects.getBulkLoads$).toBeObservable(cold('ab', { a: waitAction, b: outcome }));
    });

    it('should dispatch getBulkLoadsFailure when service throws', () => {
      // Arrange
      const error = new Error('network error');
      const action = BulkEditActions.getBulkLoads({ projectId: 'proj-1' });
      const waitAction = BulkEditActions.waitForExtraInfo({ discriminator: 'load' });
      const outcome = BulkEditActions.getBulkLoadsFailure({ error });

      actions = hot('a', { a: action });
      const response = cold('-#|', {}, error);
      bulkEditServiceMock.getBulkLoads.mockReturnValue(response);

      // Assert
      expect(effects.getBulkLoads$).toBeObservable(cold('ab', { a: waitAction, b: outcome }));
    });
  });
});
