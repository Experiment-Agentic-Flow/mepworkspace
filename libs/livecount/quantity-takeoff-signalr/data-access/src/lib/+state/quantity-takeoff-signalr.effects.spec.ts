import { TestBed } from '@angular/core/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, Subject, of } from 'rxjs';
import { signal } from '@angular/core';
import { QuantityTakeoffSignalREffects } from './quantity-takeoff-signalr.effects';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import {
  QUANTITY_TAKEOFF_BASE_URI,
  QUANTITY_TAKEOFF_ORCHESTRATOR_BASE_URI,
} from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { QTO_HUB_NAME, ORCHESTRATOR_HUB_NAME } from '../models/signalr-hub.models';
import { ModelConversionStage, STAGE_PROGRESS_MAP } from '@hcworkspace/livecount/models/model';
import { HubAction } from 'ngrx-signalr-core';

describe('QuantityTakeoffSignalREffects', () => {
  let effects: QuantityTakeoffSignalREffects;
  let actions$: ReplaySubject<HubAction>;

  const mockQtoBaseURI = 'https://test-qto';
  const mockOrchestratorBaseURI = 'https://test-orchestrator';

  const mockCustomerId = signal('customer-1');
  const mockUserId = signal('user-1');
  const mockEstimateId$ = new ReplaySubject<string>(1);

  const mockCustomerApi = { selectedCustomerId: mockCustomerId };
  const mockAuthenticateApi = { userId: mockUserId };
  const mockEstimatesApi = { selectedEstimateId$: mockEstimateId$.asObservable() };

  let mockModelsApi: jest.Mocked<ModelsApi>;
  let mockQuantityTakeoffApi: jest.Mocked<QuantityTakeoffApi>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    mockModelsApi = {
      modelsLoaded$: of(true),
      models$: of([]),
      updateModels: jest.fn(),
      handleDeleteModelsSignalRSuccess: jest.fn(),
      handleDeleteModelsSignalRFailure: jest.fn(),
      handleModelConversionSuccess: jest.fn(),
      handleModelConversionFailure: jest.fn(),
      updateModelConversionInProgress: jest.fn(),
    } as unknown as jest.Mocked<ModelsApi>;

    mockQuantityTakeoffApi = {
      objects3DIdentifiers$: of([]),
      handleDeleteTakeoffEntriesSignalRSuccess: jest.fn(),
      handleDeleteTakeoffEntriesSignalRFailure: jest.fn(),
      handleSaveTakeoffWithAnnotationsSignalRSuccess: jest.fn(),
      handleSaveTakeoffWithAnnotationsSignalRFailure: jest.fn(),
    } as unknown as jest.Mocked<QuantityTakeoffApi>;

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffSignalREffects,
        provideMockActions(() => actions$),
        { provide: CustomerApi, useValue: mockCustomerApi },
        { provide: AuthenticateApi, useValue: mockAuthenticateApi },
        { provide: EstimatesApi, useValue: mockEstimatesApi },
        { provide: ModelsApi, useValue: mockModelsApi },
        { provide: QuantityTakeoffApi, useValue: mockQuantityTakeoffApi },
        { provide: QUANTITY_TAKEOFF_BASE_URI, useValue: mockQtoBaseURI },
        { provide: QUANTITY_TAKEOFF_ORCHESTRATOR_BASE_URI, useValue: mockOrchestratorBaseURI },
      ],
    });

    effects = TestBed.inject(QuantityTakeoffSignalREffects);
  });

  it('should be created', () => {
    expect(effects).toBeTruthy();
  });

  describe('manageHubLifecycle$', () => {
    it('should emit createSignalRHub actions for both hubs when first estimate is selected', (done) => {
      const emittedActions: any[] = [];

      effects.manageHubLifecycle$.subscribe((action) => {
        emittedActions.push(action);
        // First emission creates 2 hubs (no previous to stop)
        if (emittedActions.length === 2) {
          expect(emittedActions[0].type).toBe('@ngrx/signalr/create');
          expect(emittedActions[0].hubName).toBe(QTO_HUB_NAME);
          expect(emittedActions[0].url).toContain('customer-1_user-1_estimate-1');

          expect(emittedActions[1].type).toBe('@ngrx/signalr/create');
          expect(emittedActions[1].hubName).toBe(ORCHESTRATOR_HUB_NAME);
          expect(emittedActions[1].url).toContain('customer-1_user-1_estimate-1');
          done();
        }
      });

      mockEstimateId$.next('estimate-1');
    });

    it('should emit stop actions for old hubs and create actions for new hubs on estimate change', (done) => {
      const emittedActions: any[] = [];
      let firstBatch = true;

      effects.manageHubLifecycle$.subscribe((action) => {
        emittedActions.push(action);

        // Skip first batch (2 creates)
        if (firstBatch && emittedActions.length === 2) {
          firstBatch = false;
          emittedActions.length = 0;
          mockEstimateId$.next('estimate-2');
          return;
        }

        // Second batch: 2 stops + 2 creates = 4
        if (!firstBatch && emittedActions.length === 4) {
          expect(emittedActions[0].type).toBe('@ngrx/signalr/stop');
          expect(emittedActions[0].hubName).toBe(QTO_HUB_NAME);
          expect(emittedActions[0].url).toContain('customer-1_user-1_estimate-1');

          expect(emittedActions[1].type).toBe('@ngrx/signalr/stop');
          expect(emittedActions[1].hubName).toBe(ORCHESTRATOR_HUB_NAME);

          expect(emittedActions[2].type).toBe('@ngrx/signalr/create');
          expect(emittedActions[2].url).toContain('customer-1_user-1_estimate-2');

          expect(emittedActions[3].type).toBe('@ngrx/signalr/create');
          expect(emittedActions[3].url).toContain('customer-1_user-1_estimate-2');
          done();
        }
      });

      mockEstimateId$.next('estimate-1');
    });

    it('should not emit when customerId is falsy', (done) => {
      const emittedActions: any[] = [];
      mockCustomerId.set('');

      effects.manageHubLifecycle$.subscribe((action) => {
        emittedActions.push(action);
      });

      mockEstimateId$.next('estimate-1');

      setTimeout(() => {
        expect(emittedActions.length).toBe(0);
        done();
      }, 50);
    });

    it('should build QTO hub URL with correct groupId format', (done) => {
      effects.manageHubLifecycle$.subscribe((action) => {
        if (action.hubName === QTO_HUB_NAME && action.type === '@ngrx/signalr/create') {
          expect(action.url).toBe(`${mockQtoBaseURI}/quantitytakeoffhub?groupId=customer-1_user-1_est-abc`);
          done();
        }
      });

      mockEstimateId$.next('est-abc');
    });

    it('should build orchestrator hub URL with correct groupId format', (done) => {
      effects.manageHubLifecycle$.subscribe((action) => {
        if (action.hubName === ORCHESTRATOR_HUB_NAME && action.type === '@ngrx/signalr/create') {
          expect(action.url).toBe(`${mockOrchestratorBaseURI}/quantitytakeoffhub?groupId=customer-1_user-1_est-abc`);
          done();
        }
      });

      mockEstimateId$.next('est-abc');
    });
  });

  describe('listenToQuantityTakeoffHubEvents$', () => {
    let hubOnSubjects: Record<string, Subject<any>>;
    let mockHub: any;

    beforeEach(() => {
      hubOnSubjects = {
        DeleteModelsSuccess: new Subject(),
        DeleteModelsFailure: new Subject(),
        DeleteTakeoffEntriesSuccess: new Subject(),
        DeleteTakeoffEntriesFailure: new Subject(),
        SaveTakeoffWithAnnotationsSuccess: new Subject(),
        SaveTakeoffWithAnnotationsFailure: new Subject(),
      };

      mockHub = {
        hubName: QTO_HUB_NAME,
        url: `${mockQtoBaseURI}/quantitytakeoffhub?groupId=test`,
        on: jest.fn((eventName: string) => hubOnSubjects[eventName]?.asObservable() ?? of()),
      };
    });

    it('should call modelsApi.handleDeleteModelsSignalRSuccess on DeleteModelsSuccess event', (done) => {
      const modelIds = ['model-1', 'model-2'];

      effects.listenToQuantityTakeoffHubEvents$.subscribe((action) => {
        // The first emission is startSignalRHub
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['DeleteModelsSuccess'].next(modelIds);

          setTimeout(() => {
            expect(mockModelsApi.handleDeleteModelsSignalRSuccess).toHaveBeenCalledWith(modelIds);
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: QTO_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should call modelsApi.handleDeleteModelsSignalRFailure on DeleteModelsFailure event', (done) => {
      const error = 'Delete failed';

      effects.listenToQuantityTakeoffHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['DeleteModelsFailure'].next(error);

          setTimeout(() => {
            expect(mockModelsApi.handleDeleteModelsSignalRFailure).toHaveBeenCalledWith(error);
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: QTO_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should call quantityTakeoffApi.handleDeleteTakeoffEntriesSignalRSuccess on DeleteTakeoffEntriesSuccess event', (done) => {
      const transactionId = 'txn-123';

      effects.listenToQuantityTakeoffHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['DeleteTakeoffEntriesSuccess'].next(transactionId);

          setTimeout(() => {
            expect(mockQuantityTakeoffApi.handleDeleteTakeoffEntriesSignalRSuccess).toHaveBeenCalledWith(transactionId);
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: QTO_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should call quantityTakeoffApi.handleDeleteTakeoffEntriesSignalRFailure on DeleteTakeoffEntriesFailure event', (done) => {
      const error = 'Delete entries failed';

      effects.listenToQuantityTakeoffHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['DeleteTakeoffEntriesFailure'].next(error);

          setTimeout(() => {
            expect(mockQuantityTakeoffApi.handleDeleteTakeoffEntriesSignalRFailure).toHaveBeenCalledWith(error);
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: QTO_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should call quantityTakeoffApi.handleSaveTakeoffWithAnnotationsSignalRSuccess on SaveTakeoffWithAnnotationsSuccess event', (done) => {
      const takeoffEntryIds = ['entry-1', 'entry-2'];

      effects.listenToQuantityTakeoffHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['SaveTakeoffWithAnnotationsSuccess'].next(takeoffEntryIds);

          setTimeout(() => {
            expect(mockQuantityTakeoffApi.handleSaveTakeoffWithAnnotationsSignalRSuccess).toHaveBeenCalledWith(takeoffEntryIds);
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: QTO_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should call quantityTakeoffApi.handleSaveTakeoffWithAnnotationsSignalRFailure on SaveTakeoffWithAnnotationsFailure event', (done) => {
      const error = 'Save failed';

      effects.listenToQuantityTakeoffHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['SaveTakeoffWithAnnotationsFailure'].next(error);

          setTimeout(() => {
            expect(mockQuantityTakeoffApi.handleSaveTakeoffWithAnnotationsSignalRFailure).toHaveBeenCalledWith(error);
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: QTO_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should not trigger for non-QTO hub actions', () => {
      const emittedActions: any[] = [];

      effects.listenToQuantityTakeoffHubEvents$.subscribe((action) => {
        emittedActions.push(action);
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: 'SomeOtherHub',
        url: 'https://other/hub',
        hub: mockHub,
      } as any);

      expect(emittedActions.length).toBe(0);
    });
  });

  describe('listenToOrchestratorHubEvents$', () => {
    let hubOnSubjects: Record<string, Subject<any>>;
    let mockHub: any;

    beforeEach(() => {
      hubOnSubjects = {
        ModelConversionCompleted: new Subject(),
        ModelConversionFailed: new Subject(),
        ModelConversionProgressUpdated: new Subject(),
      };

      mockHub = {
        hubName: ORCHESTRATOR_HUB_NAME,
        url: `${mockOrchestratorBaseURI}/quantitytakeoffhub?groupId=test`,
        on: jest.fn((eventName: string) => hubOnSubjects[eventName]?.asObservable() ?? of()),
      };
    });

    it('should call modelsApi.handleModelConversionSuccess on ModelConversionCompleted event', (done) => {
      effects.listenToOrchestratorHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['ModelConversionCompleted'].next({ jobModelId: 'model-abc' });

          setTimeout(() => {
            expect(mockModelsApi.handleModelConversionSuccess).toHaveBeenCalledWith('model-abc');
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: ORCHESTRATOR_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should call modelsApi.handleModelConversionFailure on ModelConversionFailed event', (done) => {
      effects.listenToOrchestratorHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['ModelConversionFailed'].next({ jobModelId: 'model-xyz' });

          setTimeout(() => {
            expect(mockModelsApi.handleModelConversionFailure).toHaveBeenCalledWith('model-xyz');
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: ORCHESTRATOR_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should call modelsApi.updateModelConversionInProgress with mapped percentage on progress event', (done) => {
      effects.listenToOrchestratorHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['ModelConversionProgressUpdated'].next({
            jobModelId: 'model-1',
            currentStage: ModelConversionStage.ExtractingElements,
          });

          setTimeout(() => {
            expect(mockModelsApi.updateModelConversionInProgress).toHaveBeenCalledWith(50);
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: ORCHESTRATOR_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should default to 0% for unknown stage', (done) => {
      effects.listenToOrchestratorHubEvents$.subscribe((action) => {
        if (action.type === '@ngrx/signalr/start') {
          hubOnSubjects['ModelConversionProgressUpdated'].next({
            jobModelId: 'model-1',
            currentStage: 99, // unknown stage
          });

          setTimeout(() => {
            expect(mockModelsApi.updateModelConversionInProgress).toHaveBeenCalledWith(0);
            done();
          }, 10);
        }
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: ORCHESTRATOR_HUB_NAME,
        url: mockHub.url,
        hub: mockHub,
      } as any);
    });

    it('should not trigger for non-orchestrator hub actions', () => {
      const emittedActions: any[] = [];

      effects.listenToOrchestratorHubEvents$.subscribe((action) => {
        emittedActions.push(action);
      });

      actions$.next({
        type: '@ngrx/signalr/hubUnstarted',
        hubName: 'SomeOtherHub',
        url: 'https://other/hub',
        hub: mockHub,
      } as any);

      expect(emittedActions.length).toBe(0);
    });
  });

  describe('hubError$', () => {
    it('should log error for QTO hub', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      effects.hubError$.subscribe();

      actions$.next({
        type: '@ngrx/signalr/error',
        hubName: QTO_HUB_NAME,
        url: `${mockQtoBaseURI}/quantitytakeoffhub`,
        error: 'Connection lost',
      } as any);

      expect(consoleSpy).toHaveBeenCalledWith(
        `SignalR Hub Error [${QTO_HUB_NAME}]:`,
        'Connection lost'
      );
      consoleSpy.mockRestore();
    });

    it('should log error for orchestrator hub', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      effects.hubError$.subscribe();

      actions$.next({
        type: '@ngrx/signalr/error',
        hubName: ORCHESTRATOR_HUB_NAME,
        url: `${mockOrchestratorBaseURI}/quantitytakeoffhub`,
        error: 'Timeout',
      } as any);

      expect(consoleSpy).toHaveBeenCalledWith(
        `SignalR Hub Error [${ORCHESTRATOR_HUB_NAME}]:`,
        'Timeout'
      );
      consoleSpy.mockRestore();
    });

    it('should not log errors for unrelated hubs', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      effects.hubError$.subscribe();

      actions$.next({
        type: '@ngrx/signalr/error',
        hubName: 'UnrelatedHub',
        url: 'https://other/hub',
        error: 'Some error',
      } as any);

      expect(consoleSpy).not.toHaveBeenCalled();
      consoleSpy.mockRestore();
    });
  });
});