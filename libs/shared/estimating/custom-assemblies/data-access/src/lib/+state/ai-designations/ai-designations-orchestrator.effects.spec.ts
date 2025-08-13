import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AiDesignationsOrchestrationRequest,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { connect, EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import * as AiDesignationsOrchestratorActions from './ai-designations.actions';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import {  ngrxSignalr } from './ai-designations-orchestrator.effects';
import { ISignalRHub, signalrConnected, signalrHubUnstarted } from 'ngrx-signalr-core';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { Guid } from 'guid-typescript';
import { AiDesignationsOrchestratorEffects } from './ai-designations-orchestrator.effects';
import { AiDesignationsFacade } from './ai-designations.facade';
import { AiDesignationsService } from '../../services/ai-designations.service';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

describe('AiDesignationsOrchestratorEffects', () => {
  let actions$;
  let aiDesignationsFacade: AiDesignationsFacade;
  let authenticateApi: AuthenticateApi;
  let aiDesignationsService: AiDesignationsService;
  let toastService: MepToastService;
  let estimatesApi: EstimatesApi;

  const aiDesignationsSagaHub = {
      hubName: 'updateAssemblyHub',
      url: 'http://assembly.service',
    };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    aiDesignationsFacade = MockService(AiDesignationsFacade, {    
      aiDesignationsOrchestrationRequest$: EMPTY,
    });

    toastService = MockService(MepToastService);

    aiDesignationsService = MockService(AiDesignationsService);

    authenticateApi = MockService(AuthenticateApi, {
      userId$: EMPTY,
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: EMPTY,
    });

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        AiDesignationsOrchestratorEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: AiDesignationsService, useValue: aiDesignationsService },
        { provide: MepToastService, useValue: toastService },
        { provide: AiDesignationsFacade, useValue: aiDesignationsFacade },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE, useFactory: () => aiDesignationsSagaHub },
      ],
    });
  });

  describe('createAiDesignationsHub$', () => {
    it('should create the ai designations hub if not already created', () => {
      const userId = 'userId';
      const estimateId = '1098765';     
      authenticateApi.userId$ = of(userId);

      jest.spyOn(ngrxSignalr, 'createSignalRHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-createSignalRHub',
          hub: _hub,
        };
      }) as any);

      const expectedHub = {
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
        hubName: aiDesignationsSagaHub.hubName,
        automaticReconnect: true,
      };

      actions$ = hot('a|', { a: AiDesignationsOrchestratorActions.startGetAiDesignations(
        { 
          aiDesignationsRequest: <any> {
            estimateId: estimateId,
          }
        }) 
      }) as any;

      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);

      expect(subject.createAiDesignationsHub$).toBeObservable(
        hot('a|', {
          a: { type: 'fake-createSignalRHub', hub: expectedHub },
        })
      );
    });

    it('should return the current hub if already created', () => {
      const userId = 'userId';
      const estimateId = '1098765';     
      authenticateApi.userId$ = of(userId);

      jest.spyOn(ngrxSignalr, 'findHub').mockImplementation(((_hub: ISignalRHub) => {
        return {
          connectionId: '1234567',
        };
      }) as any);

      jest.spyOn(ngrxSignalr, 'signalrConnected').mockImplementation(((_hub: ISignalRHub) => {
        return {
          type: 'fake-signalRHubConnected',
          hub: _hub,
        };
      }) as any);

      const expectedHub = {
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
        hubName: aiDesignationsSagaHub.hubName,        
        connectionId: '1234567',
      };

      actions$ = hot('a|', { a: AiDesignationsOrchestratorActions.startGetAiDesignations(
        { 
          aiDesignationsRequest: <any> {
            estimateId: estimateId,
          }
        }) 
      }) as any;

      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);

      expect(subject.createAiDesignationsHub$).toBeObservable(
        hot('a|', {
          a: { type: 'fake-signalRHubConnected', hub: expectedHub },
        })
      );
    });
  });

   describe('onHubConnected$', () => {
    it('should start the Get AI Designations orchestration once the hub is connected', () => {
      const userId = 'userId';
      const estimateId = '1098765';
      const aiDesignationsRequest  = <any>{
          snapshotImageUrl: 'testurl',
          correlationId: '1234567',         
          drawingId: "Test 1234",
          estimateId: '1098765',
        };

      aiDesignationsFacade.aiDesignationsOrchestrationRequest$ = of(aiDesignationsRequest);
      authenticateApi.userId$ = of(userId);
      
      actions$ = hot('a', { 
        a: signalrConnected({ 
          hubName: aiDesignationsSagaHub.hubName,
          url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
          connectionId: 'connectionId', 
        }) }) as any;

       const subject = TestBed.inject(AiDesignationsOrchestratorEffects);

      expect(subject.onHubConnected$).toBeObservable(
          cold('a', {
            a: AiDesignationsOrchestratorActions.orchestrateGetAiDesignations({ aiDesignationsRequest})
          })
        );
    });
  });

  describe('orchestrateGetAiDesignations$', () => {
    const aiDesignationsRequest: AiDesignationsOrchestrationRequest = {
      drawingSnapshotUrl: 'testurl',
      correlationId: '',         
      drawingId: "Test 1234",
      estimateId: '1098765',
    };

    beforeEach(() => {
      aiDesignationsFacade.aiDesignationsOrchestrationRequest$ = of(aiDesignationsRequest);
    });

    it('should call the orchestrator service with the request information', async() => {
      const serviceSpy = jest.spyOn(aiDesignationsService, 'orchestrateGetAiDesignations').mockReturnValue(of({}));
      const guid = Guid.create()
      jest.spyOn(Guid, 'create').mockReturnValue(guid);
      
      const action = AiDesignationsOrchestratorActions.orchestrateGetAiDesignations({ aiDesignationsRequest });
      actions$ = of(action);
      
      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);
      const emits = []; 
      subject.orchestrateGetAiDesignations$.subscribe((result) => emits.push(result));
      
      expect(emits).toEqual([AiDesignationsOrchestratorActions.getAiDesignationsStarted()]);
      expect(serviceSpy).toHaveBeenCalledWith({
        snapshotImageUrl: 'testurl',
        correlationId: guid.toString(),         
        drawingId: "Test 1234",
        estimateId: '1098765',
      });
    });

    it('should return a failed action if calling the service fails', async() => {
       const serviceSpy = jest.spyOn(aiDesignationsService, 'orchestrateGetAiDesignations')
        .mockImplementation(() => throwError({message:'Test Error'}));
      const guid = Guid.create()
      jest.spyOn(Guid, 'create').mockReturnValue(guid);
      
      const action = AiDesignationsOrchestratorActions.orchestrateGetAiDesignations({ aiDesignationsRequest });
      actions$ = of(action);
      
      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);
      const emits = []; 
      subject.orchestrateGetAiDesignations$.subscribe((result) => emits.push(result));
      
      expect(emits).toEqual([AiDesignationsOrchestratorActions.getAiDesignationsFailed({errorMessage: 'Test Error'})]);
        expect(serviceSpy).toHaveBeenCalledWith({
        snapshotImageUrl: 'testurl',
        correlationId: guid.toString(),         
        drawingId: "Test 1234",
        estimateId: '1098765',
      });
    });
  });

  describe('listenToAiDesignationsEvents$', () => {
    it('should filter the hub', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions$ = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'testHub', url: 'http://test.service' }),
      });

      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);
      let result = [];

      subject.listenToAiDesignationsEvents$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });

    it(`should start hub, handle "GetAIDesignationsSuccess" event and dispatch getAiDesignationsSuccess action`, () => {
      const userId = 'userId';
      const estimateId = '1098765';
      const schedules = [
        { id: '1', name: 'Schedule 1' },
      ]

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'GetAIDesignationsSuccess') {
            return of({
              schedules
            });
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
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
       });

      actions$ = of(action);

      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);
      const emits = []; 

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

       expect(emits).toEqual([
        AiDesignationsOrchestratorActions.getAiDesignationsSuccess({
          aiSchedules: <any>schedules
        }),
        expect.objectContaining({ type: "@ngrx/signalr/startHub" }),
      ]);
    });
  });

  describe('getAiDesignationsSuccess$', () => {
    it('should stop the signalR hub', () => {
      const userId = 'userId';
      const estimateId = '1234567';
     
      authenticateApi.userId$ = of(userId);
      estimatesApi.selectedEstimateId$ = of(estimateId);

      const expectedHub = {
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
        hubName: aiDesignationsSagaHub.hubName,
        automaticReconnect: true,
      };

      actions$ = hot('a|', { 
        a: AiDesignationsOrchestratorActions.getAiDesignationsSuccess({aiSchedules: []}), 
      });

      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);

      expect(subject.getAiDesignationsSuccess$).toBeObservable(
        hot('a|', {
          a: ngrxSignalr.stopSignalRHub(expectedHub),
        })
      );
    });
  });

  describe('getAiDesignationsFailed$', () => {
    it('should stop the signalR hub and display a toast error message', () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');
      const userId = 'userId';
      const estimateId = '1234567';
     
      authenticateApi.userId$ = of(userId);
      estimatesApi.selectedEstimateId$ = of(estimateId);
      
     const expectedHub = {
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
        hubName: aiDesignationsSagaHub.hubName,
        automaticReconnect: true,
      };

      const action = AiDesignationsOrchestratorActions.getAiDesignationsFailed({ errorMessage: 'Image invalid'}); 
      actions$ = of(action);
      
      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);
      const emits = []; 
      subject.getAiDesignationsFailed$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([ngrxSignalr.stopSignalRHub(expectedHub)]);
      expect(toastSpy).toHaveBeenCalledWith('Failed to get designations: Image invalid');
    });
  });
});