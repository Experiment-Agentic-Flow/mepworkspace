import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { EMPTY, Observable, of, ReplaySubject, throwError } from 'rxjs';
import { hot, cold } from 'jasmine-marbles';
import { map, switchMap } from 'rxjs/operators';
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

// 1. Create a shared mock hub that all tests can access
export const mockSignalRHub = {
  on: jest.fn(),
};

// 2. Mock the operator to immediately return a valid RxJS function during effect setup
jest.mock('ngrx-signalr-core', () => {
  const original = jest.requireActual('ngrx-signalr-core');
  const { map, switchMap } = require('rxjs/operators');

  return {
    ...original,
    switchMapHubToAction: jest.fn().mockImplementation((callback: any) => {
      // This returns a valid RxJS operator function
      return (source$: any) => {
        return source$.pipe(
          map((action: any) => callback({ action, hub: mockSignalRHub })),
          switchMap((result: any) => result)
        );
      };
    }),
  };
});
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
    userId: jest.fn(() => 'test-user-id'),
  };

  const mockModelsOrchestratorApi = {
    transactionIdSignal: jest.fn(() => 'test-transaction-id'),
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

  afterEach(() => {
    jest.clearAllMocks();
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
    it('should log error but not dispatch action when hub encounters an error', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const errorMsg = 'Connection error';
      const action = signalrError({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
        error: errorMsg,
      });

      actions$ = of(action);

      // Mock the actionsHub$ to emit the action
      (effects as any).actionsHub$ = actions$;

      // Subscribe to the effect (which shouldn't emit any actions since dispatch is false)
      effects.hubError$.subscribe(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith('SignalR Hub Error:', errorMsg);
      });

      consoleErrorSpy.mockRestore();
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
    it('should directly dispatch updateJobModelFileDownloadUrl action for model conversion success', (done) => {
      const userId = 'test-user-id';
      const transactionId = Guid.create().toString();
      
      // Configure the shared mock hub for this test
      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionCompleted') {
          return of(mockModelConversionResponse);
        } else {
          return EMPTY;
        }
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: `${modelSagaHubURI.url}?userId=${userId}&transactionId=${transactionId}`,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      const expectedAction = {
        type: '[Models] Update Job Model File Download URL',
        jobModelId: mockModelConversionResponse.jobModelId,
        downloadUrl: mockModelConversionResponse.modelFileDownloadUrl,
      };

      const emittedActions: any[] = [];
      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        emittedActions.push(resultAction);
        if (resultAction.type === '[Models] Update Job Model File Download URL') {
          expect(resultAction).toEqual(expectedAction);
          done();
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

    it('should directly dispatch handleModelConversionFailure action for model conversion failure', (done) => {
      const mockErrorMessage = {
        jobModelId: 'failed-model-123',
        error: 'Conversion failed',
        details: 'Invalid model format',
      };
      
      // Configure the shared mock hub for this test
      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionFailed') {
          return of(mockErrorMessage);
        } else {
          return EMPTY;
        }
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      const expectedAction = {
        type: '[Models] Handle Model Conversion Failure',
        jobModelId: mockErrorMessage.jobModelId,
      };

      const emittedActions: any[] = [];
      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        emittedActions.push(resultAction);
        if (resultAction.type === '[Models] Handle Model Conversion Failure') {
          expect(resultAction).toEqual(expectedAction);
          done();
        }
      });
    });

    it('should dispatch updateModelConversionInProgress action when ModelConversionProgressUpdated event is received with known stage', (done) => {
      const mockProgressUpdate = { currentStage: 2 }; // Stage 2 = DownloadingModel (10%)
      
      // Configure the shared mock hub for this test
      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionProgressUpdated') {
          return of(mockProgressUpdate);
        } else {
          return EMPTY;
        }
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      const expectedAction = {
        type: '[Models] Update Model Conversion In Progress',
        percentage: 10, // Stage 2 maps to 10%
      };

      const emittedActions: any[] = [];
      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        emittedActions.push(resultAction);
        if (resultAction.type === '[Models] Update Model Conversion In Progress') {
          expect(resultAction).toEqual(expectedAction);
          done();
        }
      });
    });

    it('should dispatch updateModelConversionInProgress action with 0% when ModelConversionProgressUpdated event has unknown stage', (done) => {
      const mockProgressUpdate = { currentStage: 999 }; // Unknown stage should default to 0%
      
      // Configure the shared mock hub for this test
      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionProgressUpdated') {
          return of(mockProgressUpdate);
        } else {
          return EMPTY;
        }
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      const expectedAction = {
        type: '[Models] Update Model Conversion In Progress',
        percentage: 0,
      };

      const emittedActions: any[] = [];
      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        emittedActions.push(resultAction);
        if (resultAction.type === '[Models] Update Model Conversion In Progress') {
          expect(resultAction).toEqual(expectedAction);
          done();
        }
      });
    });

    it('should dispatch updateModelConversionInProgress action with correct percentage for stage 1 (Started)', (done) => {
      const mockProgressUpdate = { currentStage: 1 }; // Stage 1 = Started (0%)
      
      // Configure the shared mock hub for this test
      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionProgressUpdated') {
          return of(mockProgressUpdate);
        } else {
          return EMPTY;
        }
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      const expectedAction = {
        type: '[Models] Update Model Conversion In Progress',
        percentage: 0, // Stage 1 maps to 0%
      };

      const emittedActions: any[] = [];
      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        emittedActions.push(resultAction);
        if (resultAction.type === '[Models] Update Model Conversion In Progress') {
          expect(resultAction).toEqual(expectedAction);
          done();
        }
      });
    });

    it('should dispatch updateModelConversionInProgress action with correct percentage for stage 5 (Completed)', (done) => {
      const mockProgressUpdate = { currentStage: 5 }; // Stage 5 = Completed (100%)
      
      // Configure the shared mock hub for this test
      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionProgressUpdated') {
          return of(mockProgressUpdate);
        } else {
          return EMPTY;
        }
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      const expectedAction = {
        type: '[Models] Update Model Conversion In Progress',
        percentage: 100, // Stage 5 maps to 100%
      };

      const emittedActions: any[] = [];
      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        emittedActions.push(resultAction);
        if (resultAction.type === '[Models] Update Model Conversion In Progress') {
          expect(resultAction).toEqual(expectedAction);
          done();
        }
      });
    });
  });
});
