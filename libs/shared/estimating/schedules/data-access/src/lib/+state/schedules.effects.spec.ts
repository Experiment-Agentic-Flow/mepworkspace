import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ListCategories,
} from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, throwError } from 'rxjs';
import * as AiDesignationsOrchestratorActions from './schedules.actions';
import { ngrxSignalr } from './schedules.effects';
import { ISignalRHub, signalrHubUnstarted } from 'ngrx-signalr-core';
import { Guid } from 'guid-typescript';
import { SchedulesEffects } from './schedules.effects';
import { SchedulesService } from '../services/schedules.service';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { signal } from '@angular/core';
import { SchedulesPartialState } from './schedules.reducer';
import {
  ContentListManagementCommands,
  ContentListManagementEvents,
} from '@hcworkspace/shared/content/list-management/api';
import { MockStore } from '@ngrx/store/testing';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SchedulesFacade } from './schedules.facade';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/schedules/tokens';
import { AiDesignationsOrchestrationRequest } from '@hcworkspace/shared/estimating/schedules/model';
import * as SchedulesActions from './schedules.actions';

describe('SchedulesEffects', () => {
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

  let store: MockStore<SchedulesPartialState>;
  let actions$;
  let schedulesService: SchedulesService;
  let toastService: MepToastService;
  let estimatesApi: EstimatesApi;
  let schedulesFacade: SchedulesFacade;

  const aiDesignationsSagaHub = {
    hubName: 'updateAssemblyHub',
    url: 'http://assembly.service',
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId: signal(null),
    });

    schedulesFacade = MockService(SchedulesFacade, {
      aiSelectedDrawing: signal(null),
      aiSchedulesInProgress: signal([]),
      loadedSchedules: signal([]),
      loadingInProgress: signal(false),
    });

    toastService = MockService(MepToastService);

    schedulesService = MockService(SchedulesService);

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
        SchedulesEffects,
        provideMockActions(() => actions$),
        provideMockStore(),
        { provide: SchedulesService, useValue: schedulesService },
        { provide: MepToastService, useValue: toastService },
        { provide: AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE, useFactory: () => aiDesignationsSagaHub },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: SchedulesFacade, useValue: schedulesFacade },
      ],
    });
  });

  describe('getAiDesignations$', () => {
    const aiDesignationsRequest: AiDesignationsOrchestrationRequest = {
      snapshotImageUrl: 'testurl',
      correlationId: '',
      drawingId: 'Test 1234',
      estimateId: '1098765',
    };

    it('should call the orchestrator service with the request information', async () => {
      const serviceSpy = jest.spyOn(schedulesService, 'getAiSchedules').mockReturnValue(of({}));
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      const action = AiDesignationsOrchestratorActions.getAiDesignations({ aiDesignationsRequest });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignations$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([AiDesignationsOrchestratorActions.getAiDesignationsStarted()]);
      expect(serviceSpy).toHaveBeenCalledWith({
        snapshotImageUrl: 'testurl',
        correlationId: guid.toString(),
        drawingId: 'Test 1234',
        estimateId: '1098765',
      });
    });

    it('should return a failed action if calling the service fails', async () => {
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');
      const serviceSpy = jest
        .spyOn(schedulesService, 'getAiSchedules')
        .mockImplementation(() => throwError({ message: 'Test Error' }));
      const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);

      const action = AiDesignationsOrchestratorActions.getAiDesignations({ aiDesignationsRequest});
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignations$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.getAiDesignationsFailed({
          aiSchedule: {
            id: '',
            drawingId: 'Test 1234',
            name: '',
            designations: [],
          },
        }),
      ]);
      expect(serviceSpy).toHaveBeenCalledWith({
        snapshotImageUrl: 'testurl',
        correlationId: guid.toString(),
        drawingId: 'Test 1234',
        estimateId: '1098765',
      });
      expect(toastSpy).toHaveBeenCalledWith('schedules.scheduleReader.getAiDesignationsFailed');
    });
  });

  describe('createAiDesignationsAndContentList$', () => {
    it('should call the designations service to start the process of creating designations', () => {
       const guid = Guid.create();
      jest.spyOn(Guid, 'create').mockReturnValue(guid);
      const schedulesService = TestBed.inject(SchedulesService);
      jest.spyOn(schedulesService, 'createAiDesignationsAndContentList').mockReturnValue(of(true));
      const action = AiDesignationsOrchestratorActions.createAiDesignationsAndContentList({
        estimateId: 'est-123',
        listCategories: 'cat-a',
        schedules: [{
          designations: [
            { id: 'd-1', description: 'test designation', key: 'A1' },
            { id: 'd-2', description: 'another designation', key: 'B2' },
          ],
          contentList: <any>{ description: 'AI Generated List' },
          drawingId: 'draw-456',
        }],
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.createAiDesignationsAndContentList$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(AiDesignationsOrchestratorActions.createAiDesignationsAndContentListStarted());
      expect(schedulesService.createAiDesignationsAndContentList).toHaveBeenCalledWith([{
        estimateId: 'est-123',
        designations: [{ id: 'd-1', description: 'test designation', key: 'A1' }, { id: 'd-2', description: 'another designation', key: 'B2' }],
        categories: ['cat-a'],
        description: 'AI Generated List',
        drawingId: 'draw-456',
        correlationId: guid.toString(),
        entityId: 'est-123',
        parentId: undefined
      }]);

    });
  });

  describe('listenToAiDesignationsEvents$', () => {
    it('should filter the hub', () => {
      jest.spyOn(ngrxSignalr, 'switchMapHubToAction');
      jest.spyOn(ngrxSignalr, 'startSignalRHub');

      actions$ = hot('a|', {
        a: signalrHubUnstarted({ hubName: 'testHub', url: 'http://test.service' }),
      });

      const subject = TestBed.inject(SchedulesEffects);
      let result = [];

      subject.listenToAiDesignationsEvents$.subscribe((e) => result.push(e));
      expect(result[0]).toBeUndefined();
    });

    it(`should start hub, handle "onCreateAiDesignationsAndContentListSuccess" event, dispatch a lisAdded 
      and a createAiDesignationsAndContentListSuccess action if completes successfully`, () => {
      const userId = 'userId';
      const estimateId = '1098765';
     
      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'CreateAiDesignationsAndContentListSuccess') {
            return of({
              drawingId: 'Test_1234',
              correlationId: 'corr-1234',
              listId: 'list-5678',
              description: 'AI Generated List',
              hasChildren: true,
              isSeeded: false,
              orderKey: 1,
              entityId: 'est-123',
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        ContentListManagementCommands.listAdded({list: {
          id: 'list-5678',
          description: 'AI Generated List',
          hasChildren: true,
          isSeeded: false,
          orderKey: 1,
          entityId: 'est-123',
          parentId: null
        }}),
        AiDesignationsOrchestratorActions.createAiDesignationsSuccess({
          drawingId: 'Test_1234',
          description: 'AI Generated List'
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
    });

    it(`should start hub, handle "GetAIDesignationsSuccess" event, show success toast, and dispatch getAiDesignationsReturned action
      if designations are returned
      and set descriptions on designations to description and show the schedule name if present`, () => {
      const userId = 'userId';
      const estimateId = '1098765';
      const schedules = [
        {
          id: '1',
          name: 'Schedule 1',
          drawingId: 'Test_1234',
          designations: [{ id: 'A1', description: 'Des 1' }],
        },
      ];

      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234', listCategories: ['Estimating:Schedules']}]);

      const toastService = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastService, 'success');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockReturnValue('AI Designations created successfully');

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'GetAIDesignationsSuccess') {
            return of({
              schedules,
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.getAiDesignationsReturned({
          aiSchedule: <any>{
            id: '1',
            drawingId: 'Test_1234',
            name: 'Schedule 1',
            designations: [{ id: 'A1', description: 'Des 1', key: 'A1' }],
          },
          listCategories: ['Estimating:Schedules']
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('schedules.scheduleReader.getAiDesignationsSuccess');
      expect(toastSpy).toHaveBeenCalledWith('AI Designations created successfully');
    });

    it(`should start hub, handle "GetAIDesignationsSuccess" event, not show success toast, and dispatch no action
      if designations are returned but the request has been cancelled`, () => {
      const userId = 'userId';
      const estimateId = '1098765';
      const schedules = [
        {
          id: '1',
          name: 'Schedule 1',
          designations: [{ id: 'A1', description: 'Des 1' }],
          drawingId: 'Test_1234',
        },
      ];

      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesInProgress = signal([]);

      const toastService = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastService, 'success');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockReturnValue('AI Designations created successfully');

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'GetAIDesignationsSuccess') {
            return of({
              schedules,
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([{ type: 'NO_ACTION' }, expect.objectContaining({ type: '@ngrx/signalr/startHub' })]);
      expect(translateSpy).not.toHaveBeenCalled();
      expect(toastSpy).not.toHaveBeenCalled();
    });

    it(`should start hub, handle "GetAIDesignationsSuccess" event, show success toast, and dispatch getAiDesignationsNoResultsFound action
      if no designations are returned
      and set descriptions on designations to id - description if id is present and show the schedule name if present`, () => {
      const userId = 'userId';
      const estimateId = '1098765';
      const schedules = [
        {
          id: '1',
          name: 'Schedule 1',
          drawingId: 'Test_1234',
          designations: null,
        },
      ];

      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Schedules']}]);

      const toastService = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockImplementation((x) => x);

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'GetAIDesignationsSuccess') {
            return of({
              schedules,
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.getAiDesignationsNoResultsFound({
          aiSchedule: <any>{
            id: '1',
            name: 'Schedule 1',
            designations: null,
            drawingId: 'Test_1234',
          },
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('schedules.scheduleReader.getAiDesignationsNoResultsFound');
      expect(toastSpy).toHaveBeenCalledWith('schedules.scheduleReader.getAiDesignationsNoResultsFound');
    });

    it(`should start hub, handle "GetAIDesignationsSuccess" event, show success toast, 
      and dispatch getAiDesignationsReturned action and set designatons to an empty array if no designations are returned and show the drawing name, page number and schedule
      if no schedule name`, () => {
      const userId = 'userId';
      const estimateId = '1098765';
      const schedules = [
        {
          id: '1',
          name: '',
          designations: [{ description: 'Des 1' }],
          drawingId: 'Test_1234',
        },
      ];

      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Schedules']}]);

      schedulesFacade.aiSelectedDrawing = signal({
        id: '1',
        name: 'Test Drawing',
        isDigitalDrawing: true,
        pageNumber: 2,
      } as Drawing);
      const toastService = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastService, 'success');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockImplementation((key) => 'key_' + key);

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'GetAIDesignationsSuccess') {
            return of({
              schedules,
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.getAiDesignationsReturned({
          aiSchedule: <any>{
            id: '1',
            name: 'Test Drawing, key_schedules.scheduleReader.page 2: key_schedules.scheduleReader.schedule',
            designations: [{ description: 'Des 1' }],
            drawingId: 'Test_1234',
          },
          listCategories: ['Estimating:Schedules']
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('schedules.scheduleReader.getAiDesignationsSuccess');
      expect(toastSpy).toHaveBeenCalledWith('key_schedules.scheduleReader.getAiDesignationsSuccess');
    });

    it(`should start hub, handle "GetAIDesignationsSuccess" event, show success toast, 
      and dispatch getAiDesignationsReturned action and set description to description if key is null on designations`, () => {
      const userId = 'userId';
      const estimateId = '1098765';
      const schedules = [
        {
          id: '1',
          name: 'Schedule 1',
          designations: [{ id: null, description: 'Des 1' }],
          drawingId: 'Test_1234',
        },
      ];

      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Schedules']}]);


      const toastService = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastService, 'success');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest
        .spyOn(translocoService, 'translate')
        .mockReturnValue('AI Designations created successfully');

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'GetAIDesignationsSuccess') {
            return of({
              schedules,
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.getAiDesignationsReturned({
          aiSchedule: <any>{
            id: '1',
            name: 'Schedule 1',
            designations: [{ id: null, description: 'Des 1',  key: null }],
            drawingId: 'Test_1234',
          },
          listCategories: ['Estimating:Schedules']
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('schedules.scheduleReader.getAiDesignationsSuccess');
      expect(toastSpy).toHaveBeenCalledWith('AI Designations created successfully');
    });

    it(`should start hub, handle "GetAiDesignationsFailed" event and show error toast, and dispatch GetAiDesignationsFailed action`, () => {
      const userId = 'userId';
      const estimateId = '1098765';

      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Schedules']}]);

      schedulesFacade.aiSelectedDrawing = signal({
        id: '1',
        name: 'Test Drawing',
        isDigitalDrawing: true,
        pageNumber: 2,
      } as Drawing);
      const toastService = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockImplementation((key) => 'key_' + key);

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'GetAiDesignationsFailed') {
            return of({
              drawingId: 'Test_1234',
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.getAiDesignationsFailed({
          aiSchedule: <any>{
            id: '',
            name: '',
            designations: [],
            drawingId: 'Test_1234',
          },
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('schedules.scheduleReader.getAiDesignationsFailed');
      expect(toastSpy).toHaveBeenCalledWith('key_schedules.scheduleReader.getAiDesignationsFailed');
    });

    it(`should start hub, handle "GetAiDesignationsFailed" event and not show an error toast, and dispatch no action if the request was cancelled`, () => {
      const userId = 'userId';
      const estimateId = '1098765';

      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesInProgress = signal([]);
      schedulesFacade.aiSelectedDrawing = signal({
        id: '1',
        name: 'Test Drawing',
        isDigitalDrawing: true,
        pageNumber: 2,
      } as Drawing);
      const toastService = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastService, 'error');

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockImplementation((key) => 'key_' + key);

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'GetAiDesignationsFailed') {
            return of({
              drawingId: 'Test_1234',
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([{ type: 'NO_ACTION' }, expect.objectContaining({ type: '@ngrx/signalr/startHub' })]);
      expect(translateSpy).not.toHaveBeenCalled();
      expect(toastSpy).not.toHaveBeenCalled();
    });

    it(`should start hub, handle "CreateAiDesignationsAndContentListFailed" event and dispatch createAiDesignationsFailed action`, () => {
      const userId = 'userId';
      const estimateId = '1098765';

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'CreateAiDesignationsAndContentListFailed') {
            return of({
              correlationId: 'corr-9999',
              description: 'Failed Schedule',
              errorMessage: 'Database connection failed'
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
          type: '@ngrx/signalr/startHub',
          hub: _hub,
        };
      }) as any);

      const action = signalrHubUnstarted({
        hubName: aiDesignationsSagaHub.hubName,
        url: `${aiDesignationsSagaHub.url}?userId=${userId}&estimateId=${estimateId}`,
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];

      subject.listenToAiDesignationsEvents$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.createAiDesignationsFailed({
          correlationId: 'corr-9999',
          description: 'Failed Schedule',
          errorMessage: 'Database connection failed'
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
    });
  });

  describe('getAiDesignationsReturned$', () => {
    it('should dispatch a command to check if the list already exists if forceUniqueScheduleNames is set to true', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      
      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({ aiSchedule,listCategories: ['Estimating:Schedules'] });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignationsReturned$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        ContentListManagementCommands.checkListExists({
          description: 'Schedule 1',
          categories: ['Estimating:Schedules'],
          entityId: '1098765',
          parentId: null,
          requestId: 'Test_1234'
        }),
      ]);
    });
  });

  describe('checkListExistsComplete$', () => {
    beforeEach(() => {
      const MOCK_DATE_STRING = '2025-12-01T09:30:00.000';
      const MOCK_DATE = new Date(MOCK_DATE_STRING);
      jest.useFakeTimers();

      jest.setSystemTime(MOCK_DATE);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should filter on only designation categories and the estimate id and then check if the list exists and if so append the date a time to the new list', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const schedulesFacade = TestBed.inject(SchedulesFacade);
       schedulesFacade.aiSchedulesPending = signal([
        { id: '1', name: 'Schedule 1', drawingId: 'draw-1', designations: [] },
        { id: '2', name: 'Schedule 2', drawingId: 'draw-2', designations: [] },
      ]);
      schedulesFacade.currentSchedule = signal(<any>{id: '123'});
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Designations']}]);

      const action = ContentListManagementEvents.checkListExistsComplete({
        categories: ['Estimating:Designations'],
        description: 'Schedule 1',
        exists: true,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234'
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.checkListExistsComplete$.subscribe((result) => emits.push(result));
      const expectedListName = `Schedule 1_2025-12-01_09-30-00`;

      expect(emits[0].type).toEqual('[AI Designations] Get AI Designations Success');
      expect(emits[0].listName).toEqual(expectedListName);
      expect(emits[0].scheduleId).toEqual('123');
    });

    it('should filter on designation categories and estimate id then check if the list exists and if not return the current list name', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadedSchedules = signal([]);
      schedulesFacade.currentSchedule = signal(<any>{id: '123'});
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Designations']}]);
      schedulesFacade.aiSchedulesPending = signal([
        { id: '1', name: 'Schedule 3', drawingId: 'draw-1', designations: [] },
        { id: '2', name: 'Schedule 2', drawingId: 'draw-2', designations: [] },
      ]);

      const action = ContentListManagementEvents.checkListExistsComplete({
        categories: ['Estimating:Designations'],
        description: 'Schedule 1',
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234'
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.checkListExistsComplete$.subscribe((result) => emits.push(result));
      const expectedListName = `Schedule 1`;

      expect(emits[0].type).toEqual('[AI Designations] Get AI Designations Success');
      expect(emits[0].listName).toEqual(expectedListName);
    });

    it('should append timestamp when schedule name exists in aiSchedules even if content list does not exist', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.currentSchedule = signal(<any>{id: '123'});
      schedulesFacade.aiSchedulesPending = signal([
        { id: '1', name: 'Schedule 1', drawingId: 'draw-1', designations: [] },
        { id: '2', name: 'Schedule 2', drawingId: 'draw-2', designations: [] },
      ]);
       schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Designations']}]);

      const action = ContentListManagementEvents.checkListExistsComplete({
        categories: ['Estimating:Designations'],
        description: 'Schedule 1',
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234'
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.checkListExistsComplete$.subscribe((result) => emits.push(result));
      const expectedListName = `Schedule 1_2025-12-01_09-30-00`;

      expect(emits[0].type).toEqual('[AI Designations] Get AI Designations Success');
      expect(emits[0].listName).toEqual(expectedListName);
    });

    it('should append timestamp when schedule name exists in both content lists and aiSchedules', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.currentSchedule = signal(<any>{id: '123'});
      schedulesFacade.aiSchedulesPending = signal([
        { id: '1', name: 'Schedule 1', drawingId: 'draw-1', designations: [] },
      ]);
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Designations']}]);

      const action = ContentListManagementEvents.checkListExistsComplete({
        categories: ['Estimating:Designations'],
        description: 'Schedule 1',
        exists: true,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234'
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.checkListExistsComplete$.subscribe((result) => emits.push(result));
      const expectedListName = `Schedule 1_2025-12-01_09-30-00`;

      expect(emits[0].type).toEqual('[AI Designations] Get AI Designations Success');
      expect(emits[0].listName).toEqual(expectedListName);
    });

    it('should not append timestamp when schedule name does not exist in content lists or aiSchedules', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.currentSchedule = signal(<any>{id: '123'});
      schedulesFacade.aiSchedulesPending = signal([
        { id: '1', name: 'Different Schedule', drawingId: 'draw-1', designations: [], listCategories: ['Estimating:Designations'] },
      ]);
      schedulesFacade.aiSchedulesInProgress = signal([{drawingId:'Test_1234',  listCategories: ['Estimating:Designations']}]);

      const action = ContentListManagementEvents.checkListExistsComplete({
        categories: ['Estimating:Designations'],
        description: 'Schedule 1',
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234'
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.checkListExistsComplete$.subscribe((result) => emits.push(result));
      const expectedListName = `Schedule 1`;

      expect(emits[0].type).toEqual('[AI Designations] Get AI Designations Success');
      expect(emits[0].listName).toEqual(expectedListName);
    });

    it('should not emit if not a designation category list', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesPending = signal([]);

      const action = ContentListManagementEvents.checkListExistsComplete({
        categories: ['Estimating:Test_1098765'],
        description: 'Schedule 1',
        exists: false,
        parentId: null,
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.checkListExistsComplete$.subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(0);
    });

    it('should not emit if for a different estimate', () => {
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimateId = signal('1098765');
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.aiSchedulesPending = signal([]);

      const action = ContentListManagementEvents.checkListExistsComplete({
        categories: ['Estimating:Designations'],
        description: 'Schedule 1',
        exists: false,
        parentId: null,
        entityId: '4578641',
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.checkListExistsComplete$.subscribe((result) => emits.push(result));

      expect(emits.length).toEqual(0);
    });
  });

  describe("listsLoadedFailure", () => {
    it('should show an error and emit loadSchedulesFailed', () => {
      const action = ContentListManagementEvents.listsLoadedFailure();
      actions$ = of(action);
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate')

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.listsLoadedFailure$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.loadSchedulesFailed(),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('schedulesDataAccess.effects.loadSchedulesFailed');
    });

  });

  describe('loadSchedules$', () => {
    it('should dispatch action to load content lists', () => {
      const action = SchedulesActions.loadSchedules({
        listCategories: ['Estimating:Schedules'],
        estimateId: '123',
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        ContentListManagementCommands.loadLists({ categories: ['Estimating:Schedules'], entityId: '123' }),
      ]);
    });
  });

  describe('expandedListsLoadedSuccess$', () => {
     it('should return loadSchedulesSuccess with empty array when loadedLists is null and loading In Progress', () => {
      const action = ContentListManagementEvents.expandedListsLoadedSuccess({
        loadedLists: null,
      });
      actions$ = of(action);
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadingInProgress = signal(true);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.expandedListsLoadedSuccess$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.loadSchedulesSuccess({ schedules: [] }),
      ]);
    });

   it('should return loadSchedulesSuccess with empty array when loadedLists is empty and loading In Progress', () => {
      const action = ContentListManagementEvents.expandedListsLoadedSuccess({
        loadedLists: [],
      });
      actions$ = of(action);
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadingInProgress = signal(true);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.expandedListsLoadedSuccess$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.loadSchedulesSuccess({ schedules: [] }),
      ]);
    });

    it('should show an error and emit loadSchedulesFailed if getAiDesignationsByListIds fails and loading In Progress', () => {
      const loadedLists = [
        { id: 'list-1', description: 'Schedule 1', parentId: null, hasChildren: false, isSeeded: false, orderKey: 0, entityId: '123' },
        { id: 'list-2', description: 'Schedule 2', parentId: null, hasChildren: false, isSeeded: false, orderKey: 1, entityId: '123' },
      ];

      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate')
      const serviceSpy = jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(throwError(() => new Error('Service failure')));
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadingInProgress = signal(true);

      const action = ContentListManagementEvents.expandedListsLoadedSuccess({
        loadedLists,
      });
      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.expandedListsLoadedSuccess$.subscribe((result) => emits.push(result));

      expect(serviceSpy).toHaveBeenCalledWith(['list-1', 'list-2']);  

      expect(emits).toEqual([
        AiDesignationsOrchestratorActions.loadSchedulesFailed(),
      ]);
      expect(translateSpy).toHaveBeenCalledWith('schedulesDataAccess.effects.loadSchedulesFailed');
    });

    it('should call getAiDesignationsByListIds with correct list ids if  and loading In Progress', () => {
      const loadedLists = [
        { id: 'list-1', description: 'Schedule 1', parentId: null, hasChildren: false, isSeeded: false, orderKey: 0, entityId: '123' },
        { id: 'list-2', description: 'Schedule 2', parentId: null, hasChildren: false, isSeeded: false, orderKey: 1, entityId: '123' },
      ];

      const serviceSpy = jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of([]));

      const action = ContentListManagementEvents.expandedListsLoadedSuccess({
        loadedLists,
      });
      actions$ = of(action);
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadingInProgress = signal(true);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.expandedListsLoadedSuccess$.subscribe((result) => emits.push(result));

      expect(serviceSpy).toHaveBeenCalledWith(['list-1', 'list-2']);
    });

    it('should map loaded lists and assemblies to AI schedules correctly if loading In Progress', () => {
      const loadedLists = [
        { id: 'list-1', description: 'Schedule 1', parentId: null, hasChildren: false, isSeeded: false, orderKey: 0, entityId: '123' },
        { id: 'list-2', description: 'Schedule 2', parentId: null, hasChildren: false, isSeeded: false, orderKey: 1, entityId: '123' },
      ];

      const assemblies = [
        { id: 'assembly-1', listId: 'list-1', key: 'A1', description: 'Designation A1', scheduleCategory: 'Category1' },
        { id: 'assembly-2', listId: 'list-1', key: 'A2', description: 'Designation A2', scheduleCategory: 'Category1' },
        { id: 'assembly-3', listId: 'list-2', key: 'B1', description: 'Designation B1', scheduleCategory: 'Category2' },
      ];

      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of(assemblies));

      const action = ContentListManagementEvents.expandedListsLoadedSuccess({
        loadedLists,
      });
      actions$ = of(action);
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadingInProgress = signal(true);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.expandedListsLoadedSuccess$.subscribe((result) => emits.push(result));

      expect(emits.length).toBe(1);
      expect(emits[0].type).toBe('[AI Designations] Load Schedules Success');
      expect(emits[0].schedules.length).toBe(2);
      
      // Check first schedule
      expect(emits[0].schedules[0].name).toBe('Schedule 1');
      expect(emits[0].schedules[0].drawingId).toBe('');
      expect(emits[0].schedules[0].category).toBe('Category1');
      expect(emits[0].schedules[0].designations.length).toBe(2);
      expect(emits[0].schedules[0].designations[0]).toEqual({ id: 'assembly-1', key: 'A1', description: 'Designation A1' });
      expect(emits[0].schedules[0].designations[1]).toEqual({ id: 'assembly-2', key: 'A2', description: 'Designation A2' });

      // Check second schedule
      expect(emits[0].schedules[1].name).toBe('Schedule 2');
      expect(emits[0].schedules[1].category).toBe('Category2');
      expect(emits[0].schedules[1].designations.length).toBe(1);
      expect(emits[0].schedules[1].designations[0]).toEqual({ id: 'assembly-3', key: 'B1', description: 'Designation B1' });
    });

    it('should handle lists with no matching assemblies if loading In Progress', () => {
      const loadedLists = [
        { id: 'list-1', description: 'Schedule 1', parentId: null, hasChildren: false, isSeeded: false, orderKey: 0, entityId: '123' },
      ];

      const assemblies = [
        { listId: 'different-list', key: 'A1', description: 'Designation A1', scheduleCategory: 'Category1' },
      ];

      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of(assemblies));

      const action = ContentListManagementEvents.expandedListsLoadedSuccess({
        loadedLists,
      });
      actions$ = of(action);
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadingInProgress = signal(true);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.expandedListsLoadedSuccess$.subscribe((result) => emits.push(result));

      expect(emits[0].schedules.length).toBe(1);
      expect(emits[0].schedules[0].name).toBe('Schedule 1');
      expect(emits[0].schedules[0].designations.length).toBe(0);
      expect(emits[0].schedules[0].category).toBe('');
    });

    it('should use empty string for category when no matching assembly found if loading In Progress', () => {
      const loadedLists = [
        { id: 'list-1', description: 'Schedule 1', parentId: null, hasChildren: false, isSeeded: false, orderKey: 0, entityId: '123' },
      ];

      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of([]));

      const action = ContentListManagementEvents.expandedListsLoadedSuccess({
        loadedLists,
      });
      actions$ = of(action);
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadingInProgress = signal(true);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.expandedListsLoadedSuccess$.subscribe((result) => emits.push(result));

      expect(emits[0].schedules[0].category).toBe('');
    });

    it('should not emit if loading is not In Progress', () => {
      const loadedLists = [
        { id: 'list-1', description: 'Schedule 1', parentId: null, hasChildren: false, isSeeded: false, orderKey: 0, entityId: '123' },
      ];

      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of([]));

      const action = ContentListManagementEvents.expandedListsLoadedSuccess({
        loadedLists,
      });
      actions$ = of(action);
      const schedulesFacade = TestBed.inject(SchedulesFacade);
      schedulesFacade.loadingInProgress = signal(false);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.expandedListsLoadedSuccess$.subscribe((result) => emits.push(result));

      expect(emits).toEqual([]);
    });
  });
});
