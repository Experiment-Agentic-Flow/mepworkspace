import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  AiDesignationsOrchestrationRequest,
  ListCategories,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import * as AiDesignationsOrchestratorActions from './ai-designations.actions';
import {  ngrxSignalr, AiDesignationsOrchestratorEffects } from './ai-designations-orchestrator.effects';
import { ISignalRHub, signalrHubUnstarted } from 'ngrx-signalr-core';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { Guid } from 'guid-typescript';
import { AiDesignationsService } from '../../services/ai-designations.service';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import * as AiDesignationsActions from './ai-designations.actions';
import { AssembliesPartialState, AssembliesState } from '../assemblies.reducer';
import { ContentListManagementCommands, ContentListManagementEvents } from '@hcworkspace/shared/content/list-management/api';

describe('AiDesignationsOrchestratorEffects', () => {
  const initialState = {
    assemblyItems: [],
    searchForItemsFailed: false,
    selectedCategories: {} as ListCategories,
    selectedList: null,
    selectedAssembly: undefined,
    error: null,
    saveListStatus: null,
    isSpinnerVisible: false,
    assemblies: [],
    assembliesLoaded: false,
    splitterConfigurations: [],
    trackingAssemblyItems: [],
    showOrderedContent: false,
    showAISchedulesPreviewPanel: false,
    aiSchedules: [],
    aiSelectedDrawing: null,
  };

  let store: MockStore<AssembliesPartialState>;
  let actions$;
  let aiDesignationsService: AiDesignationsService;
  let toastService: MepToastService;

  const aiDesignationsSagaHub = {
      hubName: 'updateAssemblyHub',
      url: 'http://assembly.service',
    };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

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
        provideMockStore({initialState}),
        { provide: AiDesignationsService, useValue: aiDesignationsService },
        { provide: MepToastService, useValue: toastService },
        { provide: AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE, useFactory: () => aiDesignationsSagaHub },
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

   describe('createAiDesignations$', () => {
    it('should successfully create designations and dispatch a success action', () => {
        // --- Arrange ---
        const contentList = <any>{ id: '123456', description: 'New List' };
        const triggerAction = AiDesignationsActions.createAiDesignations({
            estimateId: 'est-123',
            designations: [{ id: 'd-1', description: "test designation" }, { id: 'd-2', description: "another designation" }],
            listCategories: 'cat-a',
            contentList: contentList,
            drawingId: 'draw-456'
        });

        const listSuccessAction = ContentListManagementEvents.listAddedSuccess({
            list: { id: 'list-789', ...contentList }
        });

        const finalSuccessAction = AiDesignationsActions.createAiDesignationsSuccess({ drawingId: 'draw-456' });

        // Stream of actions simulating the flow
        actions$ = hot('-a-b-', {
            a: triggerAction,
            b: listSuccessAction,
        });

        // Mock the service call to succeed
        const serviceResponse = cold('--c|', { c: { status: 'created' } });
        jest.spyOn(aiDesignationsService, 'createAiDesignations').mockReturnValue(serviceResponse);

        // Expected output from the effect
        const expected = cold('-----d', { d: finalSuccessAction });

        const subject = TestBed.inject(AiDesignationsOrchestratorEffects);

        // --- Act & Assert ---
        expect(subject.createAiDesignations$).toBeObservable(expected);

        // Flush observables to check side-effects
        subject.createAiDesignations$.subscribe(() => {
            expect(store.dispatch).toHaveBeenCalledWith(
                ContentListManagementCommands.addList({ categories: [triggerAction.listCategories], list: triggerAction.contentList })
            );
            expect(aiDesignationsService.createAiDesignations).toHaveBeenCalledWith({
                estimateId: triggerAction.estimateId,
                designations: triggerAction.designations,
                listId: listSuccessAction.list.id,
            });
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
        AiDesignationsOrchestratorActions.getAiDesignationsSuccess({
          aiSchedules: <any>schedules
        }),
        expect.objectContaining({ type: "@ngrx/signalr/startHub" }),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('assemblies.designationsAutoCreate.getAiDesignationsSuccess');
      expect(toastSpy).toHaveBeenCalledWith('AI Designations created successfully');
    });
  });




});
