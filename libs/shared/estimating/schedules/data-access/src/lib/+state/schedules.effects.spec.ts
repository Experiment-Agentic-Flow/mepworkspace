import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ListCategories } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { hot } from 'jest-marbles';
import { MockService } from 'ng-mocks';
import { EMPTY, of, ReplaySubject, Subject, throwError } from 'rxjs';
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
import { AssembliesActions } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';
import { AutocountEvents } from '@hcworkspace/shared/estimating/autocount/api';
import * as SchedulesActions from './schedules.actions';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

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
        {
          provide: SharedGraphicalTakeoffApi,
          useValue: MockService(SharedGraphicalTakeoffApi, { selectionRectangleComplete: jest.fn() }),
        },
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

      const action = AiDesignationsOrchestratorActions.getAiDesignations({ aiDesignationsRequest });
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
        schedules: [
          {
            designations: [
              { id: 'd-1', description: 'test designation', key: 'A1' },
              { id: 'd-2', description: 'another designation', key: 'B2' },
            ],
            contentList: <any>{ description: 'AI Generated List' },
            drawingId: 'draw-456',
          },
        ],
      });

      actions$ = of(action);

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.createAiDesignationsAndContentList$.subscribe((result) => emits.push(result));

      expect(emits[0]).toEqual(AiDesignationsOrchestratorActions.createAiDesignationsAndContentListStarted());
      expect(schedulesService.createAiDesignationsAndContentList).toHaveBeenCalledWith([
        {
          estimateId: 'est-123',
          designations: [
            { id: 'd-1', description: 'test designation', key: 'A1' },
            { id: 'd-2', description: 'another designation', key: 'B2' },
          ],
          categories: ['cat-a'],
          description: 'AI Generated List',
          drawingId: 'draw-456',
          correlationId: guid.toString(),
          entityId: 'est-123',
          parentId: undefined,
        },
      ]);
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
        ContentListManagementCommands.listAdded({
          list: {
            id: 'list-5678',
            description: 'AI Generated List',
            hasChildren: true,
            isSeeded: false,
            orderKey: 1,
            entityId: 'est-123',
            parentId: null,
          },
        }),
        AiDesignationsOrchestratorActions.createAiDesignationsSuccess({
          drawingId: 'Test_1234',
          description: 'AI Generated List',
          listId: 'list-5678',
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
    });

    it(`should start hub, handle "onCreateAiDesignationsAndContentListSuccess" event, dispatch only createAiDesignationsSuccess when listId is null`, () => {
      const userId = 'userId';
      const estimateId = '1098765';

      const hub: any = {
        on: jest.fn((eventName) => {
          if (eventName === 'CreateAiDesignationsAndContentListSuccess') {
            return of({
              drawingId: 'Test_1234',
              correlationId: 'corr-1234',
              listId: null,
              description: 'AI Generated List',
              hasChildren: false,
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
        AiDesignationsOrchestratorActions.createAiDesignationsSuccess({
          drawingId: 'Test_1234',
          description: 'AI Generated List',
          listId: null,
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
      schedulesFacade.aiSchedulesInProgress = signal([
        { drawingId: 'Test_1234', listCategories: ['Estimating:Schedules'] },
      ]);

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
          listCategories: ['Estimating:Schedules'],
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
      schedulesFacade.aiSchedulesInProgress = signal([
        { drawingId: 'Test_1234', listCategories: ['Estimating:Schedules'] },
      ]);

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
      schedulesFacade.aiSchedulesInProgress = signal([
        { drawingId: 'Test_1234', listCategories: ['Estimating:Schedules'] },
      ]);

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
          listCategories: ['Estimating:Schedules'],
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
      schedulesFacade.aiSchedulesInProgress = signal([
        { drawingId: 'Test_1234', listCategories: ['Estimating:Schedules'] },
      ]);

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
            designations: [{ id: null, description: 'Des 1', key: null }],
            drawingId: 'Test_1234',
          },
          listCategories: ['Estimating:Schedules'],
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
      schedulesFacade.aiSchedulesInProgress = signal([
        { drawingId: 'Test_1234', listCategories: ['Estimating:Schedules'] },
      ]);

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
              errorMessage: 'Database connection failed',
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
          errorMessage: 'Database connection failed',
        }),
        expect.objectContaining({ type: '@ngrx/signalr/startHub' }),
      ]);
    });
  });

  describe('getAiDesignationsReturned$', () => {
    const MOCK_DATE_STRING = '2025-12-01T09:30:00.000';
    const MOCK_DATE = new Date(MOCK_DATE_STRING);
    const MOCK_FORMATTED_DATE = '2025-12-01_09-30-00';

    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(MOCK_DATE);

      const estimatesApiInj = TestBed.inject(EstimatesApi);
      estimatesApiInj.selectedEstimateId = signal('1098765');

      const schedulesFacadeInj = TestBed.inject(SchedulesFacade);
      schedulesFacadeInj.currentSchedule = signal(<any>{ id: 'schedule-123' });
      schedulesFacadeInj.aiSchedulesPending = signal([]);
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('should dispatch checkListExists to the store for each category', () => {
      // Arrange
      const storeSpy = jest.spyOn(TestBed.inject(MockStore), 'dispatch');
      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };
      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({
        aiSchedule,
        listCategories: ['Estimating:Schedules', 'Estimating:Designations'],
      });
      const c1 = ContentListManagementEvents.checkListExistsComplete({
        description: 'Schedule 1',
        categories: ['Estimating:Schedules'],
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234',
      });
      const c2 = ContentListManagementEvents.checkListExistsComplete({
        description: 'Schedule 1',
        categories: ['Estimating:Designations'],
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234',
      });
      actions$ = of(action, c1, c2);

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      subject.getAiDesignationsReturned$.subscribe();

      // Assert
      expect(storeSpy).toHaveBeenCalledWith(
        ContentListManagementCommands.checkListExists({
          description: 'Schedule 1',
          categories: ['Estimating:Schedules'],
          entityId: '1098765',
          parentId: null,
          requestId: 'Test_1234',
        })
      );
      expect(storeSpy).toHaveBeenCalledWith(
        ContentListManagementCommands.checkListExists({
          description: 'Schedule 1',
          categories: ['Estimating:Designations'],
          entityId: '1098765',
          parentId: null,
          requestId: 'Test_1234',
        })
      );
    });

    it('should use empty string as description when schedule name is null', () => {
      // Arrange
      const storeSpy = jest.spyOn(TestBed.inject(MockStore), 'dispatch');
      const aiSchedule = <any>{ id: '1', name: null, drawingId: 'Test_1234' };
      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({
        aiSchedule,
        listCategories: ['Estimating:Schedules'],
      });
      const response = ContentListManagementEvents.checkListExistsComplete({
        description: '',
        categories: ['Estimating:Schedules'],
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234',
      });
      actions$ = of(action, response);

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      subject.getAiDesignationsReturned$.subscribe();

      // Assert
      expect(storeSpy).toHaveBeenCalledWith(
        ContentListManagementCommands.checkListExists({
          description: '',
          categories: ['Estimating:Schedules'],
          entityId: '1098765',
          parentId: null,
          requestId: 'Test_1234',
        })
      );
    });

    it('should emit getAiDesignationsSuccess with original name when list does not exist and no pending match', () => {
      // Arrange
      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };
      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({
        aiSchedule,
        listCategories: ['Estimating:Schedules'],
      });
      const response = ContentListManagementEvents.checkListExistsComplete({
        description: 'Schedule 1',
        categories: ['Estimating:Schedules'],
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234',
      });
      actions$ = of(action, response);

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignationsReturned$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits[0]).toEqual(
        SchedulesActions.getAiDesignationsSuccess({
          listName: 'Schedule 1',
          scheduleId: 'schedule-123',
          drawingId: 'Test_1234',
        })
      );
    });

    it('should call selectionRectangleComplete on the facade with the resolved listName and current schedule id', () => {
      // Arrange
      const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };
      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({
        aiSchedule,
        listCategories: ['Estimating:Schedules'],
      });
      const response = ContentListManagementEvents.checkListExistsComplete({
        description: 'Schedule 1',
        categories: ['Estimating:Schedules'],
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234',
      });
      actions$ = of(action, response);

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      subject.getAiDesignationsReturned$.subscribe();

      // Assert
      expect(sharedGraphicalTakeoffApi.selectionRectangleComplete).toHaveBeenCalledWith('Schedule 1', 'schedule-123');
    });

    it('should emit getAiDesignationsSuccess with timestamp when list exists in content lists', () => {
      // Arrange
      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };
      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({
        aiSchedule,
        listCategories: ['Estimating:Schedules'],
      });
      const response = ContentListManagementEvents.checkListExistsComplete({
        description: 'Schedule 1',
        categories: ['Estimating:Schedules'],
        exists: true,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234',
      });
      actions$ = of(action, response);

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignationsReturned$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits[0]).toEqual(
        SchedulesActions.getAiDesignationsSuccess({
          listName: `Schedule 1_${MOCK_FORMATTED_DATE}`,
          scheduleId: 'schedule-123',
          drawingId: 'Test_1234',
        })
      );
    });

    it('should emit getAiDesignationsSuccess with timestamp when name matches aiSchedulesPending even if list does not exist', () => {
      // Arrange
      const schedulesFacadeInj = TestBed.inject(SchedulesFacade);
      schedulesFacadeInj.aiSchedulesPending = signal([
        { id: '2', name: 'Schedule 1', drawingId: 'draw-other', designations: [] } as any,
      ]);

      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };
      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({
        aiSchedule,
        listCategories: ['Estimating:Schedules'],
      });
      const response = ContentListManagementEvents.checkListExistsComplete({
        description: 'Schedule 1',
        categories: ['Estimating:Schedules'],
        exists: false,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234',
      });
      actions$ = of(action, response);

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignationsReturned$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits[0]).toEqual(
        SchedulesActions.getAiDesignationsSuccess({
          listName: `Schedule 1_${MOCK_FORMATTED_DATE}`,
          scheduleId: 'schedule-123',
          drawingId: 'Test_1234',
        })
      );
    });

    it('should emit getAiDesignationsSuccess with timestamp when both content list exists and schedule name is in aiSchedulesPending', () => {
      // Arrange
      const schedulesFacadeInj = TestBed.inject(SchedulesFacade);
      schedulesFacadeInj.aiSchedulesPending = signal([
        { id: '2', name: 'Schedule 1', drawingId: 'draw-other', designations: [] } as any,
      ]);

      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };
      const action = AiDesignationsOrchestratorActions.getAiDesignationsReturned({
        aiSchedule,
        listCategories: ['Estimating:Schedules'],
      });
      const response = ContentListManagementEvents.checkListExistsComplete({
        description: 'Schedule 1',
        categories: ['Estimating:Schedules'],
        exists: true,
        parentId: null,
        entityId: '1098765',
        requestId: 'Test_1234',
      });
      actions$ = of(action, response);

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignationsReturned$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits[0]).toEqual(
        SchedulesActions.getAiDesignationsSuccess({
          listName: `Schedule 1_${MOCK_FORMATTED_DATE}`,
          scheduleId: 'schedule-123',
          drawingId: 'Test_1234',
        })
      );
    });

    it('should not emit when checkListExistsComplete is for a different requestId', () => {
      // Arrange — use Subject so the inner actions$ never completes (mimics production hot observable)
      const actionsSubject = new Subject();
      actions$ = actionsSubject;

      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };

      // Act — subscribe before emitting
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignationsReturned$.subscribe((result) => emits.push(result));

      actionsSubject.next(
        AiDesignationsOrchestratorActions.getAiDesignationsReturned({
          aiSchedule,
          listCategories: ['Estimating:Schedules'],
        })
      );
      actionsSubject.next(
        ContentListManagementEvents.checkListExistsComplete({
          description: 'Schedule 1',
          categories: ['Estimating:Schedules'],
          exists: false,
          parentId: null,
          entityId: '1098765',
          requestId: 'DIFFERENT_REQUEST_ID',
        })
      );

      // Assert — inner take(1) never fired (no matching requestId), so no emission
      expect(emits.length).toEqual(0);
    });

    it('should not emit when checkListExistsComplete is for a different entityId', () => {
      // Arrange — use Subject so the inner actions$ never completes (mimics production hot observable)
      const actionsSubject = new Subject();
      actions$ = actionsSubject;

      const aiSchedule = <any>{ id: '1', name: 'Schedule 1', drawingId: 'Test_1234' };

      // Act — subscribe before emitting
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.getAiDesignationsReturned$.subscribe((result) => emits.push(result));

      actionsSubject.next(
        AiDesignationsOrchestratorActions.getAiDesignationsReturned({
          aiSchedule,
          listCategories: ['Estimating:Schedules'],
        })
      );
      actionsSubject.next(
        ContentListManagementEvents.checkListExistsComplete({
          description: 'Schedule 1',
          categories: ['Estimating:Schedules'],
          exists: false,
          parentId: null,
          entityId: '0000000',
          requestId: 'Test_1234',
        })
      );

      // Assert — inner take(1) never fired (no matching entityId), so no emission
      expect(emits.length).toEqual(0);
    });
  });

  describe('loadSchedules$', () => {
    let store: MockStore<SchedulesPartialState>;

    beforeEach(() => {
      store = TestBed.inject(MockStore);
      jest.spyOn(store, 'dispatch');
      schedulesFacade.loadingInProgress = signal(true);
    });

    it('should dispatch loadLists to store for the category', () => {
      // Arrange
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists: [] });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      subject.loadSchedules$.subscribe();

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(
        ContentListManagementCommands.loadLists({ categories: ['Estimating:Schedules'], entityId: '123' })
      );
    });

    it('should emit loadSchedulesSuccess with empty schedules when loadedLists is empty', () => {
      // Arrange
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists: [] });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits).toEqual([SchedulesActions.loadSchedulesSuccess({ schedules: [] })]);
    });

    it('should emit loadSchedulesSuccess with empty schedules when loadedLists is null', () => {
      // Arrange
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists: null });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits).toEqual([SchedulesActions.loadSchedulesSuccess({ schedules: [] })]);
    });

    it('should call getAiDesignationsByListIds with list ids from loadedLists', () => {
      // Arrange
      const loadedLists = [
        { id: 'list-1', description: 'Schedule 1' },
        { id: 'list-2', description: 'Schedule 2' },
      ];
      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of([]));
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      subject.loadSchedules$.subscribe();

      // Assert
      expect(schedulesService.getAiDesignationsByListIds).toHaveBeenCalledWith(['list-1', 'list-2']);
    });

    it('should map loaded lists and assemblies to AI schedules correctly', () => {
      // Arrange
      const loadedLists = [
        { id: 'list-1', description: 'Schedule 1' },
        { id: 'list-2', description: 'Schedule 2' },
      ];
      const assemblies = [
        { id: 'a-1', listId: 'list-1', key: 'A1', description: 'Designation A1', scheduleCategory: 'Category1' },
        { id: 'a-2', listId: 'list-1', key: 'A2', description: 'Designation A2', scheduleCategory: 'Category1' },
        { id: 'a-3', listId: 'list-2', key: 'B1', description: 'Designation B1', scheduleCategory: 'Category2' },
      ];
      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of(assemblies));
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits.length).toBe(1);
      expect(emits[0].type).toBe('[AI Designations] Load Schedules Success');
      expect(emits[0].schedules.length).toBe(2);
      expect(emits[0].schedules[0].name).toBe('Schedule 1');
      expect(emits[0].schedules[0].drawingId).toBe('');
      expect(emits[0].schedules[0].category).toBe('Category1');
      expect(emits[0].schedules[0].listCategories).toEqual(['Estimating:Schedules']);
      expect(emits[0].schedules[0].designations).toEqual([
        { id: 'a-1', key: 'A1', description: 'Designation A1' },
        { id: 'a-2', key: 'A2', description: 'Designation A2' },
      ]);
      expect(emits[0].schedules[1].name).toBe('Schedule 2');
      expect(emits[0].schedules[1].category).toBe('Category2');
      expect(emits[0].schedules[1].listCategories).toEqual(['Estimating:Schedules']);
      expect(emits[0].schedules[1].designations).toEqual([{ id: 'a-3', key: 'B1', description: 'Designation B1' }]);
    });

    it('should exclude assemblies with a falsy key from designations', () => {
      // Arrange
      const loadedLists = [{ id: 'list-1', description: 'Schedule 1' }];
      const assemblies = [
        { id: 'a-1', listId: 'list-1', key: 'A1', description: 'Has key', scheduleCategory: 'Cat1' },
        { id: 'a-2', listId: 'list-1', key: null, description: 'Null key', scheduleCategory: 'Cat1' },
        { id: 'a-3', listId: 'list-1', key: '', description: 'Empty key', scheduleCategory: 'Cat1' },
        { id: 'a-4', listId: 'list-1', key: undefined, description: 'Undefined key', scheduleCategory: 'Cat1' },
      ];
      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of(assemblies));
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits[0].schedules[0].designations).toEqual([{ id: 'a-1', key: 'A1', description: 'Has key' }]);
    });

    it('should exclude schedules with no designations after filtering out assemblies with falsy keys', () => {
      // Arrange
      const loadedLists = [
        { id: 'list-1', description: 'Has Designations' },
        { id: 'list-2', description: 'All Keys Are Null' },
        { id: 'list-3', description: 'No Assemblies At All' },
      ];
      const assemblies = [
        { id: 'a-1', listId: 'list-1', key: 'K1', description: 'Valid', scheduleCategory: 'Cat1' },
        { id: 'a-2', listId: 'list-2', key: null, description: 'Null key', scheduleCategory: 'Cat2' },
        { id: 'a-3', listId: 'list-2', key: '', description: 'Empty key', scheduleCategory: 'Cat2' },
      ];
      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of(assemblies));
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits[0].schedules.length).toBe(1);
      expect(emits[0].schedules[0].id).toBe('list-1');
    });

    it('should use empty string for category when no matching assembly found', () => {
      // Arrange
      const loadedLists = [{ id: 'list-1', description: 'Schedule 1' }];
      // Assembly has a valid key so the schedule is not filtered out, but scheduleCategory is absent → category defaults to ''
      jest
        .spyOn(schedulesService, 'getAiDesignationsByListIds')
        .mockReturnValue(of([{ id: 'a-1', listId: 'list-1', key: 'K1', description: 'Desc' }]));
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits[0].schedules[0].category).toBe('');
    });

    it('should show error toast and emit loadSchedulesFailed when getAiDesignationsByListIds fails', () => {
      // Arrange
      const loadedLists = [{ id: 'list-1', description: 'Schedule 1' }];
      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(throwError(() => new Error('fail')));
      const translocoService = TestBed.inject(TranslocoService);
      const translateSpy = jest.spyOn(translocoService, 'translate');
      const toastServiceStub = TestBed.inject(MepToastService);
      const toastSpy = jest.spyOn(toastServiceStub, 'error');
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits).toEqual([SchedulesActions.loadSchedulesFailed()]);
      expect(translateSpy).toHaveBeenCalledWith('schedulesDataAccess.effects.loadSchedulesFailed');
      expect(toastSpy).toHaveBeenCalled();
    });

    it('should dispatch loadLists for each category when multiple categories provided', () => {
      // Arrange
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject;
      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of([]));

      const subject = TestBed.inject(SchedulesEffects);
      subject.loadSchedules$.subscribe();

      // Act
      actionsSubject.next(
        SchedulesActions.loadSchedules({
          listCategories: [['Estimating:Schedules'], ['Estimating:Designations']],
          estimateId: '456',
        })
      );
      actionsSubject.next(ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists: [] }));
      actionsSubject.next(ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists: [] }));

      // Assert
      expect(store.dispatch).toHaveBeenCalledWith(
        ContentListManagementCommands.loadLists({ categories: ['Estimating:Schedules'], entityId: '456' })
      );
      expect(store.dispatch).toHaveBeenCalledWith(
        ContentListManagementCommands.loadLists({ categories: ['Estimating:Designations'], entityId: '456' })
      );
    });

    it('should accumulate lists from all categories and call service with all list ids', () => {
      // Arrange
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject;
      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(of([]));

      const subject = TestBed.inject(SchedulesEffects);
      subject.loadSchedules$.subscribe();

      // Act
      actionsSubject.next(
        SchedulesActions.loadSchedules({
          listCategories: [['Estimating:Schedules'], ['Estimating:Designations']],
          estimateId: '123',
        })
      );
      actionsSubject.next(
        ContentListManagementEvents.expandedListsLoadedSuccess({
          loadedLists: [{ id: 'list-1', description: 'Schedule A' }],
        })
      );
      actionsSubject.next(
        ContentListManagementEvents.expandedListsLoadedSuccess({
          loadedLists: [{ id: 'list-2', description: 'Schedule B' }],
        })
      );

      // Assert
      expect(schedulesService.getAiDesignationsByListIds).toHaveBeenCalledWith(['list-1', 'list-2']);
    });

    it('should set listCategories on each schedule from its originating category when multiple categories are used', () => {
      // Arrange
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject;
      // Provide one assembly per list so neither schedule is filtered out by designations.length > 0
      jest.spyOn(schedulesService, 'getAiDesignationsByListIds').mockReturnValue(
        of([
          { id: 'a-1', listId: 'list-1', key: 'K1', description: 'Desc A', scheduleCategory: 'Cat1' },
          { id: 'a-2', listId: 'list-2', key: 'K2', description: 'Desc B', scheduleCategory: 'Cat2' },
        ])
      );

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Act
      actionsSubject.next(
        SchedulesActions.loadSchedules({
          listCategories: [['Estimating:Schedules'], ['Estimating:Designations']],
          estimateId: '123',
        })
      );
      actionsSubject.next(
        ContentListManagementEvents.expandedListsLoadedSuccess({
          loadedLists: [{ id: 'list-1', description: 'Schedule A' }],
        })
      );
      actionsSubject.next(
        ContentListManagementEvents.expandedListsLoadedSuccess({
          loadedLists: [{ id: 'list-2', description: 'Designation B' }],
        })
      );

      // Assert
      expect(emits.length).toBe(1);
      const schedules = emits[0].schedules;
      expect(schedules.find((s) => s.id === 'list-1').listCategories).toEqual(['Estimating:Schedules']);
      expect(schedules.find((s) => s.id === 'list-2').listCategories).toEqual(['Estimating:Designations']);
    });

    it('should complete loading with empty schedules when listsLoadedFailure fires before all categories complete', () => {
      // Arrange
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject;

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Act
      actionsSubject.next(
        SchedulesActions.loadSchedules({
          listCategories: [['Estimating:Schedules'], ['Estimating:Designations']],
          estimateId: '123',
        })
      );
      // takeUntil triggers on failure â†’ reduce fires with [] â†’ loadSchedulesSuccess({ schedules: [] })
      actionsSubject.next(ContentListManagementEvents.listsLoadedFailure());

      // Assert
      expect(emits).toEqual([SchedulesActions.loadSchedulesSuccess({ schedules: [] })]);
    });

    it('should set schedule id to the content list id when mapping loaded lists', () => {
      // Arrange
      const loadedLists = [{ id: 'list-abc', description: 'My Schedule' }];
      // Provide an assembly so the schedule is not filtered out by designations.length > 0
      jest
        .spyOn(schedulesService, 'getAiDesignationsByListIds')
        .mockReturnValue(
          of([{ id: 'a-1', listId: 'list-abc', key: 'K1', description: 'Desc', scheduleCategory: 'Cat' }])
        );
      const success = ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists });
      actions$ = of(
        SchedulesActions.loadSchedules({ listCategories: [['Estimating:Schedules']], estimateId: '123' }),
        success
      );

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits[0].schedules[0].id).toBe('list-abc');
    });

    it('should not emit when loadingInProgress is false', () => {
      // Arrange
      schedulesFacade.loadingInProgress = signal(false);
      const actionsSubject = new Subject<any>();
      actions$ = actionsSubject;

      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.loadSchedules$.subscribe((result) => emits.push(result));

      // Act
      actionsSubject.next(
        SchedulesActions.loadSchedules({
          listCategories: [['Estimating:Schedules']],
          estimateId: '123',
        })
      );
      // filter(loadingInProgress=false) blocks expandedListsLoadedSuccess â†’ take(1) never fires â†’ reduce never fires
      actionsSubject.next(ContentListManagementEvents.expandedListsLoadedSuccess({ loadedLists: [] }));

      // Assert
      expect(emits).toEqual([]);
    });
  });

  describe('listDeletedSuccess$', () => {
    it('should dispatch deleteLoadedScheduleSuccess with the listId from the action', () => {
      // Arrange
      actions$ = of(ContentListManagementEvents.listDeletedSuccess({ listId: 'list-123' }));

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.listDeletedSuccess$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits).toEqual([SchedulesActions.deleteLoadedScheduleSuccess({ listId: 'list-123' })]);
    });
  });

  describe('deleteAssemblySuccess$', () => {
    it('should dispatch deleteDesignationFromLoadedSchedule with the assemblyId from the action', () => {
      // Arrange
      actions$ = of(AssembliesActions.deleteAssemblySuccess({ assemblyId: 'assembly-abc' }));

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.deleteAssemblySuccess$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits).toEqual([SchedulesActions.deleteDesignationFromLoadedSchedule({ assemblyId: 'assembly-abc' })]);
    });
  });

  describe('runAIForSelectedDrawingsV2$', () => {
    it('should dispatch deleteAllSchedules when runAIForSelectedDrawingsV2 is fired', () => {
      // Arrange
      actions$ = of(AutocountEvents.runAIForSelectedDrawingsV2());

      // Act
      const subject = TestBed.inject(SchedulesEffects);
      const emits = [];
      subject.runAIForSelectedDrawingsV2$.subscribe((result) => emits.push(result));

      // Assert
      expect(emits).toEqual([SchedulesActions.deleteAllSchedules()]);
    });
  });
});
