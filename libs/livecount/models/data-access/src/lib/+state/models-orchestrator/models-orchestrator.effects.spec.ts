import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { EMPTY, Observable, of } from 'rxjs';
import {
  signalrError,
  signalrHubUnstarted,
  startSignalRHub,
  switchMapHubToAction,
} from 'ngrx-signalr-core';
import { ModelsFacade } from '../../+state/models.facade';
import { ModelsService } from '../../services/models.service';
import { ModelsOrchestratorEffects } from './models-orchestrator.effects';
import * as ModelsOrchestratorActions from './models-orchestrator.actions';
import { ModelConversionResponse } from '@hcworkspace/livecount/models/model';
import { provideMockStore } from '@ngrx/store/testing';

// Access the ngrx-signalr-core functions used in the effects
const ngrxSignalr = {
  switchMapHubToAction,
  startSignalRHub,
  signalrHubUnstarted,
};

// Create a shared mock hub
export const mockSignalRHub = {
  on: jest.fn(),
};

// Mock ngrx-signalr-core
jest.mock('ngrx-signalr-core', () => {
  const original = jest.requireActual('ngrx-signalr-core');
  const { map, switchMap } = require('rxjs/operators');

  return {
    ...original,
    switchMapHubToAction: jest.fn().mockImplementation((callback: any) => {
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

  const mockModelsService = {
    getAddModelsHub: jest.fn(() => ({
      url: `${modelSagaHubURI.url}?groupId=customer_user_estimate_ADD_MODEL`,
      hubName: modelSagaHubURI.hubName,
    })),
  };

  const mockModelsFacade = {
    handleModelConversionSuccess: jest.fn(),
    handleModelConversionFailure: jest.fn(),
    updateModelConversionInProgress: jest.fn(),
  };

  beforeEach(() => {
    jest.resetAllMocks();
    // Restore mocks after resetAllMocks clears them
    mockModelsService.getAddModelsHub.mockReturnValue({
      url: `${modelSagaHubURI.url}?groupId=customer_user_estimate_ADD_MODEL`,
      hubName: modelSagaHubURI.hubName,
    });
    // Restore switchMapHubToAction mock after resetAllMocks clears it
    (switchMapHubToAction as jest.Mock).mockImplementation((callback: any) => {
      const { map, switchMap } = require('rxjs/operators');
      return (source$: any) =>
        source$.pipe(
          map((action: any) => callback({ action, hub: mockSignalRHub })),
          switchMap((result: any) => result)
        );
    });

    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ModelsOrchestratorEffects,
        provideMockActions(() => actions$),
        provideMockStore({}),
        { provide: ModelsService, useValue: mockModelsService },
        { provide: ModelsFacade, useValue: mockModelsFacade },
      ],
    });

    effects = TestBed.inject(ModelsOrchestratorEffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('createHubConnection$', () => {
    it('should dispatch createSignalRHub with URL containing groupId from notificationGroupIdSignal', (done) => {
      actions$ = of(ModelsOrchestratorActions.createHubConnection());

      effects.createHubConnection$.subscribe((action: any) => {
        expect(action.type).toBe('@ngrx/signalr/createHub');
        expect(action.url).toBe(`${modelSagaHubURI.url}?groupId=customer_user_estimate_ADD_MODEL`);
        expect(action.hubName).toBe(modelSagaHubURI.hubName);
        expect(action.automaticReconnect).toBe(true);
        done();
      });
    });
  });

  describe('disconnectHubConnection$', () => {
    it('should dispatch stopSignalRHub with hub matching notificationGroupIdSignal URL', (done) => {
      actions$ = of(ModelsOrchestratorActions.disconnectHubConnection());

      effects.disconnectHubConnection$.subscribe((action: any) => {
        expect(action.type).toBe('@ngrx/signalr/stopHub');
        expect(action.url).toBe(`${modelSagaHubURI.url}?groupId=customer_user_estimate_ADD_MODEL`);
        expect(action.hubName).toBe(modelSagaHubURI.hubName);
        done();
      });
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
      (effects as any).actionsHub$ = actions$;

      effects.hubError$.subscribe(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith('SignalR Hub Error:', errorMsg);
      });

      consoleErrorSpy.mockRestore();
    });
  });

  describe('listenToAddModelEvents$', () => {
    it('should call modelsFacade.handleModelConversionSuccess for ModelConversionCompleted and only dispatch startSignalRHub', (done) => {
      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionCompleted') {
          return of(mockModelConversionResponse);
        }
        return EMPTY;
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      const emittedActions: any[] = [];
      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        emittedActions.push(resultAction);
        if (resultAction.type === '@ngrx/signalr/startHub') {
          expect(mockModelsFacade.handleModelConversionSuccess).toHaveBeenCalledWith(
            mockModelConversionResponse.jobModelId
          );
          expect(emittedActions.every((a) => a.type === '@ngrx/signalr/startHub')).toBe(true);
          done();
        }
      });
    });

    it('should call modelsFacade.handleModelConversionFailure for ModelConversionFailed', (done) => {
      const mockError = { jobModelId: 'failed-model-123', error: 'Conversion failed' };

      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionFailed') {
          return of(mockError);
        }
        return EMPTY;
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        if (resultAction.type === '@ngrx/signalr/startHub') {
          expect(mockModelsFacade.handleModelConversionFailure).toHaveBeenCalledWith(mockError.jobModelId);
          done();
        }
      });
    });

    it('should call modelsFacade.updateModelConversionInProgress for ModelConversionProgressUpdated with known stage', (done) => {
      const mockProgress = { currentStage: 2 }; // Stage 2 = 10%

      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionProgressUpdated') {
          return of(mockProgress);
        }
        return EMPTY;
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        if (resultAction.type === '@ngrx/signalr/startHub') {
          expect(mockModelsFacade.updateModelConversionInProgress).toHaveBeenCalledWith(10);
          done();
        }
      });
    });

    it('should call modelsFacade.updateModelConversionInProgress with 0% for unknown stage', (done) => {
      const mockProgress = { currentStage: 999 };

      mockSignalRHub.on.mockImplementation((eventName) => {
        if (eventName === 'ModelConversionProgressUpdated') {
          return of(mockProgress);
        }
        return EMPTY;
      });

      const action = signalrHubUnstarted({
        hubName: modelSagaHubURI.hubName,
        url: modelSagaHubURI.url,
      });

      actions$ = of(action);
      (effects as any).actionsHub$ = actions$;

      effects.listenToAddModelEvents$.subscribe((resultAction) => {
        if (resultAction.type === '@ngrx/signalr/startHub') {
          expect(mockModelsFacade.updateModelConversionInProgress).toHaveBeenCalledWith(0);
          done();
        }
      });
    });

    it('should handle model conversion completed event', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions$ = of(signalrHubUnstarted({ hubName: 'testHub', url: 'http://test.service' }));

      const subject = TestBed.inject(ModelsOrchestratorEffects);
      const result = [];
      subject.listenToAddModelEvents$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });
  });
});

