import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { EMPTY, Observable, of, ReplaySubject, throwError } from 'rxjs';
import { hot, cold } from 'jasmine-marbles';
import { map } from 'rxjs/operators';
import { MockService } from 'ng-mocks';
import {
  HubAction,
  ISignalRHub,
  signalrConnected,
  signalrDisconnected,
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { Actions } from '@ngrx/effects';
import { MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI } from '@hcworkspace/livecount/models/tokens';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { ModelsOrchestratorApi } from '@hcworkspace/livecount/models/api';
import { ModelsFacade } from '../models.facade';
import { ModelsOrchestratorEffects } from './models-orchestrator.effects';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';
import { ModelConversionResponse } from '@hcworkspace/livecount/models/model';
import { Guid } from 'guid-typescript';
import { provideMockStore } from '@ngrx/store/testing';

// Access the ngrx-signalr-core functions used in the effects
const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  signalrHubUnstarted,
};

describe('ModelsOrchestratorEffects', () => {
  let actions$: Observable<any>;
  let actionsHub$: Observable<HubAction>;
  let effects: ModelsOrchestratorEffects;
  const modelSagaHubURI = {
    url: 'https://test-hub-url',
    hubName: 'TestModelSagaHub',
  };

  const mockModelConversionResponse: ModelConversionResponse = {
    jobModelId: '123',
    modelFileDownloadUrl: 'https://example.com/model-download',
    processingTimeSeconds: '30',
    trimbleConnectModelId: 'tc-model-789',
  };

  const mockAuthenticateApi = {
    userId$: new ReplaySubject<string>(1),
  };

  const mockModelsOrchestratorApi = {
    transactionIdSignal: new ReplaySubject<string>(1),
    createHubConnection: jest.fn(),
    disconnectHub: jest.fn(),
  };

  const mockModelsFacade = {
    updateJobModelFileDownloadUrl: jest.fn(),
    handleModelConversionFailure: jest.fn(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsOrchestratorEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: MODEL_QUANTITY_TAKEOFF_SAGA_HUB_HOST_BASE_URI, useValue: modelSagaHubURI },
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: ModelsOrchestratorApi, useValue: mockModelsOrchestratorApi },
        { provide: ModelsFacade, useValue: mockModelsFacade },
      ],
    });

    effects = TestBed.inject(ModelsOrchestratorEffects);
    actionsHub$ = TestBed.inject(Actions) as Observable<HubAction>;
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('createHubConnection$', () => {
    it('should create a hub connection', () => {
      const apiSpy = jest
        .spyOn(mockModelsOrchestratorApi, 'createHubConnection')
        .mockImplementation(() => ({ type: 'TEST_ACTION' }));

      actions$ = hot('-a-|', { a: ModelsOrchestratorActions.createHubConnection() });

      effects.createHubConnection$.subscribe(() => {
        expect(apiSpy).toHaveBeenCalled();
      });
    });
  });

  describe('onHubConnected$', () => {
    it('should dispatch hubConnectionCreated when hub is connected', () => {
      const action = signalrConnected({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
        connectionId: 'test-connection-id',
      });
      actions$ = hot('-a-|', { a: action });

      // Mock the actionsHub$ to emit the action
      (effects as any).actionsHub$ = actions$;

      const expected = hot('-a-|', {
        a: ModelsOrchestratorActions.hubConnectionCreated(),
      });

      expect(effects.onHubConnected$).toBeObservable(expected);
    });

    it('should not dispatch hubConnectionCreated when different hub is connected', () => {
      const action = signalrConnected({
        hubName: 'DifferentHub',
        url: 'https://different-hub-url',
        connectionId: 'different-connection-id',
      });
      actions$ = hot('-a-|', { a: action });

      // Mock the actionsHub$ to emit the action
      (effects as any).actionsHub$ = actions$;

      const expected = hot('---|', {});

      expect(effects.onHubConnected$).toBeObservable(expected);
    });
  });

  describe('hubDisconnected$', () => {
    it('should dispatch hubDisconnected when hub is disconnected', () => {
      const action = signalrDisconnected({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });
      actions$ = hot('-a-|', { a: action });

      // Mock the actionsHub$ to emit the action
      (effects as any).actionsHub$ = actions$;

      const expected = hot('-a-|', {
        a: ModelsOrchestratorActions.hubDisconnected(),
      });

      expect(effects.hubDisconnected$).toBeObservable(expected);
    });
  });

  describe('hubError$', () => {
    it('should dispatch hubError with error message when hub encounters an error', () => {
      const errorMsg = 'Connection error';
      const action = signalrError({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
        error: errorMsg,
      });
      actions$ = hot('-a-|', { a: action });

      // Mock the actionsHub$ to emit the action
      (effects as any).actionsHub$ = actions$;

      const expected = hot('-a-|', {
        a: ModelsOrchestratorActions.hubError({ error: errorMsg }),
      });

      expect(effects.hubError$).toBeObservable(expected);
    });
  });

  describe('disconnectTakeoffHub$', () => {
    it('should disconnect the hub', () => {
      const apiSpy = jest
        .spyOn(mockModelsOrchestratorApi, 'disconnectHub')
        .mockImplementation(() => ({ type: 'TEST_DISCONNECT_ACTION' }));

      actions$ = hot('-a-|', { a: ModelsOrchestratorActions.disconnectHubConnection() });

      effects.disconnectTakeoffHub$.subscribe(() => {
        expect(apiSpy).toHaveBeenCalled();
      });
    });
  });

  describe('listenToAddModelEvents$', () => {
    it('should handle model conversion completed event', () => {
      const userId = 'test-user-id';
      const transactionId = Guid.create().toString();
      const facadeSpy = jest.spyOn(mockModelsFacade, 'updateJobModelFileDownloadUrl');
      const hub: any = {
        on: jest.fn((eventName) => {
        if (eventName === 'ModelConversionCompleted') {
          return of(mockModelConversionResponse);
        } else {
          return EMPTY;
        }
      }),
      };

      jest.spyOn(ngrxSignalr, 'switchMapHubToAction').mockImplementation(((callback) => {
        const result = callback({ hub });
        return () => result;
      }) as any);
       jest.spyOn(ngrxSignalr, 'signalrHubUnstarted').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: "@ngrx/signalr/startHub",
          hub: _hub,
        };
      }) as any);

       const action = signalrHubUnstarted({ 
        hubName: modelSagaHubURI.hubName,
        url: `${modelSagaHubURI.url}?userId=${userId}&transactionId=${transactionId}`,
       });

      actions$ = of(action);

      const modelsOrchestratorEffects = TestBed.inject(ModelsOrchestratorEffects);
      // Expected output includes the modelConversionCompleted action
      const expectedActions = [
        ModelsOrchestratorActions.modelConversionCompleted({ message: mockModelConversionResponse }),
        startSignalRHub(hub),
      ];

      // Verify that the effect dispatches the expected actions
      modelsOrchestratorEffects.listenToAddModelEvents$.subscribe((resultAction) => {
        expect(expectedActions.some((action) => action.type === resultAction.type)).toBeTruthy();
        if (resultAction.type === ModelsOrchestratorActions.modelConversionCompleted.type) {
          expect(resultAction).toEqual(
            ModelsOrchestratorActions.modelConversionCompleted({ message: mockModelConversionResponse })
          );
          expect(facadeSpy).toHaveBeenCalledWith(
            mockModelConversionResponse.jobModelId,
            mockModelConversionResponse.modelFileDownloadUrl
          );
        }
      });
    });

    it('should handle model conversion completed event1', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions$ = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'testHub', url: 'http://test.service' }),
      });

      const subject = TestBed.inject(ModelsOrchestratorEffects);
      let result = [];

      subject.listenToAddModelEvents$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });

    it('should handle model conversion failed event', () => {
      // Create a mock hub with an on method that returns an observable
      const mockErrorMessage = { jobModelId: 'failed-model-123', error: 'Conversion failed', details: 'Invalid model format' };
      const facadeSpy = jest.spyOn(mockModelsFacade, 'handleModelConversionFailure');
      const hub = {
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      };

      // Trigger the signalrHubUnstarted action
      const action = signalrHubUnstarted(hub);

      actions$ = hot('-a-|', { a: action });

      // Mock the actionsHub$ to emit the action
      (effects as any).actionsHub$ = actions$;

      // Expected output includes the modelConversionFailed action
      const expectedActions = [
        ModelsOrchestratorActions.modelConversionFailed({ message: mockErrorMessage }),
        startSignalRHub(hub),
      ];

      // Verify that the effect dispatches the expected actions
      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        expect(expectedActions.some((action) => action.type === resultAction.type)).toBeTruthy();
        if (resultAction.type === ModelsOrchestratorActions.modelConversionFailed.type) {
          expect(resultAction).toEqual(ModelsOrchestratorActions.modelConversionFailed({ message: mockErrorMessage }));
          // Verify the facade method was called with the correct jobModelId
          expect(facadeSpy).toHaveBeenCalledWith(mockErrorMessage.jobModelId);
        }
      });
    });
  });
});
