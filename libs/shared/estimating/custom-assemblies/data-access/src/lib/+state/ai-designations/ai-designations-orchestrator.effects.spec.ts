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
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { signal } from '@angular/core';
import { ContentListManagementCommands } from '@hcworkspace/shared/content/list-management/api';

describe('AiDesignationsOrchestratorEffects', () => {
  let actions$;
  let aiDesignationsService: AiDesignationsService;
  let toastService: MepToastService;
  let estimatesApi: EstimatesApi;

  const aiDesignationsSagaHub = {
      hubName: 'updateAssemblyHub',
      url: 'http://assembly.service',
    };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal(null),
    });


    toastService = MockService(MepToastService);

    aiDesignationsService = MockService(AiDesignationsService);

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        AiDesignationsOrchestratorEffects,
        provideMockActions(() => actions$),
        { provide: AiDesignationsService, useValue: aiDesignationsService },
        { provide: MepToastService, useValue: toastService },
        { provide: AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE, useFactory: () => aiDesignationsSagaHub },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
      ],
    });
  });

  describe('orchestrateGetAiDesignations$', () => {
    const aiDesignationsRequest: AiDesignationsOrchestrationRequest = {
      snapshotImageUrl: 'testurl',
      correlationId: '',
      drawingId: "Test 1234",
      estimateId: '1098765',
    };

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
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');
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
      expect(toastSpy).toHaveBeenCalledWith('Failed to get designations: Test Error');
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

    it(`should start hub, handle "GetAIDesignationsSuccess" event, show success toast, and dispatch getAiDesignationsSuccess action`, () => {
      const userId = 'userId';
      const estimateId = '1098765';
      const schedules = [
        { id: '1', name: 'Schedule 1' },
      ]

      const toastService = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastService, 'success');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate')
        .mockReturnValue('AI Designations created successfully');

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
        AiDesignationsOrchestratorActions.getAiDesignationsReturned({
          aiSchedule: <any>{ id: '1', name: 'Schedule 1' }
        }),
        expect.objectContaining({ type: "@ngrx/signalr/startHub" }),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('assemblies.designationsAutoCreate.getAiDesignationsSuccess');
      expect(toastSpy).toHaveBeenCalledWith('AI Designations created successfully');
    });
  });

  describe('getAiDesignationsReturned$', () => {
    it('should dispatch a command to check if the list already exists', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const aiSchedule = <any>{ id: '1', name: 'Schedule 1' };

      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({ aiSchedule });
      actions$ = of(action);

      const subject = TestBed.inject(AiDesignationsOrchestratorEffects);
      const emits = [];
      subject.getAiDesignationsReturned$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([ContentListManagementCommands.checkListExists({
        description: 'Schedule 1',
        categories: ['Estimating:Designations_1098765'],
        parentId: null,
      })]);
    });
  });
});
