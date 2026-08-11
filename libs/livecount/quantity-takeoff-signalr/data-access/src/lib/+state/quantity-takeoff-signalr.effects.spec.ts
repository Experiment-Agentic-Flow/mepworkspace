import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import {
  QUANTITY_TAKEOFF_BASE_URI,
  QUANTITY_TAKEOFF_ORCHESTRATOR_BASE_URI,
} from '@hcworkspace/livecount/quantity-takeoff/tokens';
import {
  ModelConversionProgress,
  ModelConversionResponse,
  STAGE_PROGRESS_MAP,
  ModelConversionStage,
} from '@hcworkspace/livecount/models/model';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, Observable, of, Subject, switchMap } from 'rxjs';
import { QuantityTakeoffSignalREffects, ngrxSignalr } from './quantity-takeoff-signalr.effects';
import {
  ORCHESTRATOR_HUB_EVENTS,
  ORCHESTRATOR_HUB_NAME,
  QTO_HUB_EVENTS,
  QTO_HUB_NAME,
} from '../models/signalr-hub.models';

describe(QuantityTakeoffSignalREffects.name, () => {
  let actions$: Observable<any>;
  let estimatesApi: EstimatesApi;
  let authenticateApi: AuthenticateApi;
  let customerApi: CustomerApi;
  let featureFlagsApi: FeatureFlagsApi;
  let modelsApi: ModelsApi;
  let quantityTakeoffApi: QuantityTakeoffApi;

  beforeEach(() => {
    jest.resetAllMocks();

    jest.spyOn(ngrxSignalr, 'startSignalRHub');
    jest.spyOn(ngrxSignalr, 'createSignalRHub');
    jest.spyOn(ngrxSignalr, 'stopSignalRHub');
    // Provide a no-op default so the effects class can instantiate in tests that don't test hub events
    jest
      .spyOn(ngrxSignalr, 'switchMapHubToAction')
      .mockReturnValue((source: Observable<any>) => source.pipe(switchMap(() => EMPTY)));

    estimatesApi = MockService(EstimatesApi, { selectedEstimateId$: of('estimateId') });
    authenticateApi = MockService(AuthenticateApi, { userId: signal('userId') });
    customerApi = MockService(CustomerApi, { selectedCustomerId: signal('customerId') });
    featureFlagsApi = MockService(FeatureFlagsApi, { getFlagStatus: jest.fn().mockReturnValue(signal(true)) });
    modelsApi = MockService(ModelsApi, {
      handleDeleteModelsSignalRSuccess: jest.fn(),
      handleDeleteModelsSignalRFailure: jest.fn(),
      handleModelConversionSuccess: jest.fn(),
      handleModelConversionFailure: jest.fn(),
      updateModelConversionInProgress: jest.fn(),
    });
    quantityTakeoffApi = MockService(QuantityTakeoffApi, {
      handleDeleteTakeoffEntriesSignalRSuccess: jest.fn(),
      handleDeleteTakeoffEntriesSignalRFailure: jest.fn(),
      handleSaveTakeoffWithAnnotationsSignalRSuccess: jest.fn(),
      handleSaveTakeoffWithAnnotationsSignalRFailure: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        QuantityTakeoffSignalREffects,
        provideMockActions(() => actions$),
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: CustomerApi, useValue: customerApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: ModelsApi, useValue: modelsApi },
        { provide: QuantityTakeoffApi, useValue: quantityTakeoffApi },
        { provide: QUANTITY_TAKEOFF_BASE_URI, useValue: 'https://test-qto' },
        { provide: QUANTITY_TAKEOFF_ORCHESTRATOR_BASE_URI, useValue: 'https://test-orchestrator' },
      ],
    });
  });

  describe('manageHubLifecycle$', () => {
    it('should dispatch createSignalRHub for both hubs when all context values are present', () => {
      // Arrange
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);
      effects.manageHubLifecycle$.subscribe();

      // Act
      TestBed.flushEffects();

      // Assert
      expect(ngrxSignalr.createSignalRHub).toHaveBeenCalledWith(expect.objectContaining({ hubName: QTO_HUB_NAME }));
      expect(ngrxSignalr.createSignalRHub).toHaveBeenCalledWith(
        expect.objectContaining({ hubName: ORCHESTRATOR_HUB_NAME })
      );
    });

    it('should build QTO hub URL with automaticReconnect using correct groupId', () => {
      // Arrange
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);
      effects.manageHubLifecycle$.subscribe();

      // Act
      TestBed.flushEffects();

      // Assert
      expect(ngrxSignalr.createSignalRHub).toHaveBeenCalledWith(
        expect.objectContaining({
          hubName: QTO_HUB_NAME,
          url: 'https://test-qto/quantitytakeoffhub?groupId=customerId_userId_estimateId',
          automaticReconnect: true,
        })
      );
    });

    it('should build Orchestrator hub URL with automaticReconnect and timeout option using correct groupId', () => {
      // Arrange
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);
      effects.manageHubLifecycle$.subscribe();

      // Act
      TestBed.flushEffects();

      // Assert
      expect(ngrxSignalr.createSignalRHub).toHaveBeenCalledWith(
        expect.objectContaining({
          hubName: ORCHESTRATOR_HUB_NAME,
          url: 'https://test-orchestrator/quantitytakeoffhub?groupId=customerId_userId_estimateId',
          automaticReconnect: true,
          options: { timeout: 300000 },
        })
      );
    });

    it('should not dispatch any actions when customerId is empty', () => {
      // Arrange
      customerApi.selectedCustomerId = signal('');
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);
      effects.manageHubLifecycle$.subscribe();

      // Act
      TestBed.flushEffects();

      // Assert
      expect(ngrxSignalr.createSignalRHub).not.toHaveBeenCalled();
    });

    it('should not dispatch any actions when userId is empty', () => {
      // Arrange
      authenticateApi.userId = signal('');
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);
      effects.manageHubLifecycle$.subscribe();

      // Act
      TestBed.flushEffects();

      // Assert
      expect(ngrxSignalr.createSignalRHub).not.toHaveBeenCalled();
    });

    it('should not dispatch any actions when estimateId is empty', () => {
      // Arrange
      estimatesApi.selectedEstimateId$ = of('');
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);
      effects.manageHubLifecycle$.subscribe();

      // Act
      TestBed.flushEffects();

      // Assert
      expect(ngrxSignalr.createSignalRHub).not.toHaveBeenCalled();
    });

    it('should not dispatch any actions when the 3D takeoff license feature flag is disabled', () => {
      // Arrange
      (featureFlagsApi.getFlagStatus as jest.Mock).mockReturnValue(signal(false));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);
      effects.manageHubLifecycle$.subscribe();

      // Act
      TestBed.flushEffects();

      // Assert
      expect(ngrxSignalr.createSignalRHub).not.toHaveBeenCalled();
    });

    it('should dispatch stopSignalRHub for previous hubs and createSignalRHub for new hubs when estimate changes', () => {
      // Arrange
      const estimateId$ = new Subject<string>();
      estimatesApi.selectedEstimateId$ = estimateId$.asObservable();
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);
      effects.manageHubLifecycle$.subscribe();
      TestBed.flushEffects();

      // Act — first emission creates hubs, second emission stops old and creates new
      estimateId$.next('estimate-1');
      TestBed.flushEffects();
      estimateId$.next('estimate-2');

      // Assert
      expect(ngrxSignalr.stopSignalRHub).toHaveBeenCalledWith(expect.objectContaining({ hubName: QTO_HUB_NAME }));
      expect(ngrxSignalr.stopSignalRHub).toHaveBeenCalledWith(
        expect.objectContaining({ hubName: ORCHESTRATOR_HUB_NAME })
      );
      expect(ngrxSignalr.createSignalRHub).toHaveBeenCalledWith(
        expect.objectContaining({
          hubName: QTO_HUB_NAME,
          url: expect.stringContaining('estimate-2'),
        })
      );
      expect(ngrxSignalr.createSignalRHub).toHaveBeenCalledWith(
        expect.objectContaining({
          hubName: ORCHESTRATOR_HUB_NAME,
          url: expect.stringContaining('estimate-2'),
        })
      );
    });
  });

  describe('listenToQuantityTakeoffHubEvents$', () => {
    const buildMockHub = (eventEmissions: Partial<Record<string, Observable<any>>>) => ({
      on: jest.fn().mockImplementation((eventName: string) => eventEmissions[eventName] ?? EMPTY),
    });

    const setupSwitchMapMock = (hub: ReturnType<typeof buildMockHub>) => {
      (ngrxSignalr.switchMapHubToAction as jest.Mock).mockImplementation(
        (callback: any) => (source: Observable<any>) => source.pipe(switchMap(() => callback({ hub })))
      );
    };

    beforeEach(() => {
      (ngrxSignalr.startSignalRHub as jest.Mock).mockReturnValue({ type: '[SignalR] Start Hub' });
    });

    it('should start the QTO hub when signalrHubUnstarted fires for QTO hub', () => {
      // Arrange
      const hub = buildMockHub({});
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: QTO_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToQuantityTakeoffHubEvents$.subscribe();

      // Assert
      expect(ngrxSignalr.startSignalRHub).toHaveBeenCalledWith(hub);
    });

    it('should not process hub events when signalrHubUnstarted fires for a different hub', () => {
      // Arrange
      const hub = buildMockHub({});
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: ORCHESTRATOR_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToQuantityTakeoffHubEvents$.subscribe();

      // Assert
      expect(ngrxSignalr.startSignalRHub).not.toHaveBeenCalled();
    });

    it('should call handleDeleteModelsSignalRSuccess when DeleteModelsSuccess event fires', () => {
      // Arrange
      const modelIds = ['model-1', 'model-2'];
      const hub = buildMockHub({ [QTO_HUB_EVENTS.DeleteModelsSuccess]: of(modelIds) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: QTO_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToQuantityTakeoffHubEvents$.subscribe();

      // Assert
      expect(modelsApi.handleDeleteModelsSignalRSuccess).toHaveBeenCalledWith(modelIds);
    });

    it('should call handleDeleteModelsSignalRFailure when DeleteModelsFailure event fires', () => {
      // Arrange
      const error = 'delete models error';
      const hub = buildMockHub({ [QTO_HUB_EVENTS.DeleteModelsFailure]: of(error) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: QTO_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToQuantityTakeoffHubEvents$.subscribe();

      // Assert
      expect(modelsApi.handleDeleteModelsSignalRFailure).toHaveBeenCalledWith(error);
    });

    it('should call handleDeleteTakeoffEntriesSignalRSuccess when DeleteTakeoffEntriesSuccess event fires', () => {
      // Arrange
      const transactionId = 'txn-abc-123';
      const hub = buildMockHub({ [QTO_HUB_EVENTS.DeleteTakeoffEntriesSuccess]: of(transactionId) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: QTO_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToQuantityTakeoffHubEvents$.subscribe();

      // Assert
      expect(quantityTakeoffApi.handleDeleteTakeoffEntriesSignalRSuccess).toHaveBeenCalledWith(transactionId);
    });

    it('should call handleDeleteTakeoffEntriesSignalRFailure when DeleteTakeoffEntriesFailure event fires', () => {
      // Arrange
      const error = 'delete takeoff entries error';
      const hub = buildMockHub({ [QTO_HUB_EVENTS.DeleteTakeoffEntriesFailure]: of(error) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: QTO_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToQuantityTakeoffHubEvents$.subscribe();

      // Assert
      expect(quantityTakeoffApi.handleDeleteTakeoffEntriesSignalRFailure).toHaveBeenCalledWith(error);
    });

    it('should call handleSaveTakeoffWithAnnotationsSignalRSuccess when SaveTakeoffWithAnnotationsSuccess event fires', () => {
      // Arrange
      const takeoffEntryIds = ['entry-1', 'entry-2'];
      const hub = buildMockHub({ [QTO_HUB_EVENTS.SaveTakeoffWithAnnotationsSuccess]: of(takeoffEntryIds) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: QTO_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToQuantityTakeoffHubEvents$.subscribe();

      // Assert
      expect(quantityTakeoffApi.handleSaveTakeoffWithAnnotationsSignalRSuccess).toHaveBeenCalledWith(takeoffEntryIds);
    });

    it('should call handleSaveTakeoffWithAnnotationsSignalRFailure when SaveTakeoffWithAnnotationsFailure event fires', () => {
      // Arrange
      const error = 'save takeoff error';
      const hub = buildMockHub({ [QTO_HUB_EVENTS.SaveTakeoffWithAnnotationsFailure]: of(error) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: QTO_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToQuantityTakeoffHubEvents$.subscribe();

      // Assert
      expect(quantityTakeoffApi.handleSaveTakeoffWithAnnotationsSignalRFailure).toHaveBeenCalledWith(error);
    });
  });

  describe('listenToOrchestratorHubEvents$', () => {
    const buildMockHub = (eventEmissions: Partial<Record<string, Observable<any>>>) => ({
      on: jest.fn().mockImplementation((eventName: string) => eventEmissions[eventName] ?? EMPTY),
    });

    const setupSwitchMapMock = (hub: ReturnType<typeof buildMockHub>) => {
      (ngrxSignalr.switchMapHubToAction as jest.Mock).mockImplementation(
        (callback: any) => (source: Observable<any>) => source.pipe(switchMap(() => callback({ hub })))
      );
    };

    beforeEach(() => {
      (ngrxSignalr.startSignalRHub as jest.Mock).mockReturnValue({ type: '[SignalR] Start Hub' });
    });

    it('should start the Orchestrator hub when signalrHubUnstarted fires for Orchestrator hub', () => {
      // Arrange
      const hub = buildMockHub({});
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: ORCHESTRATOR_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToOrchestratorHubEvents$.subscribe();

      // Assert
      expect(ngrxSignalr.startSignalRHub).toHaveBeenCalledWith(hub);
    });

    it('should not process hub events when signalrHubUnstarted fires for a different hub', () => {
      // Arrange
      const hub = buildMockHub({});
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: QTO_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToOrchestratorHubEvents$.subscribe();

      // Assert
      expect(ngrxSignalr.startSignalRHub).not.toHaveBeenCalled();
    });

    it('should call handleModelConversionSuccess with jobModelId when ModelConversionCompleted event fires', () => {
      // Arrange
      const response: ModelConversionResponse = { jobModelId: 'job-model-123' };
      const hub = buildMockHub({ [ORCHESTRATOR_HUB_EVENTS.ModelConversionCompleted]: of(response) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: ORCHESTRATOR_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToOrchestratorHubEvents$.subscribe();

      // Assert
      expect(modelsApi.handleModelConversionSuccess).toHaveBeenCalledWith(response.jobModelId);
    });

    it('should call handleModelConversionFailure with jobModelId when ModelConversionFailed event fires', () => {
      // Arrange
      const response = { jobModelId: 'job-model-456' };
      const hub = buildMockHub({ [ORCHESTRATOR_HUB_EVENTS.ModelConversionFailed]: of(response) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: ORCHESTRATOR_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToOrchestratorHubEvents$.subscribe();

      // Assert
      expect(modelsApi.handleModelConversionFailure).toHaveBeenCalledWith(response.jobModelId);
    });

    it('should call updateModelConversionInProgress with mapped percentage when ModelConversionProgressUpdated event fires', () => {
      // Arrange
      const progress: ModelConversionProgress = {
        jobModelId: 'job-model-789',
        currentStage: ModelConversionStage.ExtractingElements,
      };
      const expectedPercentage = STAGE_PROGRESS_MAP[ModelConversionStage.ExtractingElements];
      const hub = buildMockHub({ [ORCHESTRATOR_HUB_EVENTS.ModelConversionProgressUpdated]: of(progress) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: ORCHESTRATOR_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToOrchestratorHubEvents$.subscribe();

      // Assert
      expect(modelsApi.updateModelConversionInProgress).toHaveBeenCalledWith(expectedPercentage);
    });

    it('should call updateModelConversionInProgress with 0 when currentStage is not in STAGE_PROGRESS_MAP', () => {
      // Arrange
      const progress: ModelConversionProgress = {
        jobModelId: 'job-model-000',
        currentStage: 999,
      };
      const hub = buildMockHub({ [ORCHESTRATOR_HUB_EVENTS.ModelConversionProgressUpdated]: of(progress) });
      setupSwitchMapMock(hub);
      actions$ = of(ngrxSignalr.signalrHubUnstarted({ hubName: ORCHESTRATOR_HUB_NAME, url: 'test-url' }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.listenToOrchestratorHubEvents$.subscribe();

      // Assert
      expect(modelsApi.updateModelConversionInProgress).toHaveBeenCalledWith(0);
    });
  });

  describe('hubError$', () => {
    it('should log error to console for QTO hub errors', () => {
      // Arrange
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = new Error('qto signalr error');
      actions$ = of(ngrxSignalr.signalrError({ hubName: QTO_HUB_NAME, url: 'test-url', error }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.hubError$.subscribe();

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith(`SignalR Hub Error [${QTO_HUB_NAME}]:`, error);
    });

    it('should log error to console for Orchestrator hub errors', () => {
      // Arrange
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = new Error('orchestrator signalr error');
      actions$ = of(ngrxSignalr.signalrError({ hubName: ORCHESTRATOR_HUB_NAME, url: 'test-url', error }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.hubError$.subscribe();

      // Assert
      expect(consoleSpy).toHaveBeenCalledWith(`SignalR Hub Error [${ORCHESTRATOR_HUB_NAME}]:`, error);
    });

    it('should not log error for unrelated hub names', () => {
      // Arrange
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const error = new Error('other hub error');
      actions$ = of(ngrxSignalr.signalrError({ hubName: 'SomeOtherHub', url: 'test-url', error }));
      const effects = TestBed.inject(QuantityTakeoffSignalREffects);

      // Act
      effects.hubError$.subscribe();

      // Assert
      expect(consoleSpy).not.toHaveBeenCalled();
    });
  });
});
