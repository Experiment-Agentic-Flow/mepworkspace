import { TestBed } from '@angular/core/testing';
import { ListCategories } from '@hcworkspace/shared/estimating/content/assembly-library/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { ReplaySubject } from 'rxjs';
import { SchedulesFacade } from './schedules.facade';
import { SchedulesPartialState } from './schedules.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as AiDesignationsActions from './schedules.actions';
import { schedulesQuery } from './schedules.selectors';
import { createSignalRHub, stopSignalRHub } from 'ngrx-signalr-core';
import { AiDesignationsOrchestrationRequest, ScheduleCategory } from '@hcworkspace/shared/estimating/schedules/model';
import { AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE } from '@hcworkspace/shared/estimating/schedules/tokens';
import { ContentListManagementCommands } from '@hcworkspace/shared/content/list-management/api';

describe('SchedulesFacade', () => {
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

  let actions$: ReplaySubject<any>;

  const aiDesignationsSagaHub = {
    hubName: 'aiDesignationsHub',
    url: 'http://assembly.service',
  };

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        SchedulesFacade,
        provideMockStore({ initialState }),
        provideMockActions(() => actions$),
        { provide: AI_DESIGNATIONS_SAGA_HUB_HOST_URI_BASE, useFactory: () => aiDesignationsSagaHub },
      ],
    });

    store = TestBed.inject(Store) as MockStore<SchedulesPartialState>;
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(SchedulesFacade);
    expect(subject).toBeTruthy();
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('aiSchedules$ should return a list of schedules', () => {
    const expectedValue = [{ id: '422875' }, { id: '741292' }];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getLoadedSchedules, <any>expectedValue);

    const subject = TestBed.inject(SchedulesFacade);

    const emits = [];
    subject.loadedSchedules$.subscribe((drawing) => emits.push(drawing));

    expect(emits[0]).toEqual(expectedValue);
  });

  it('aiSchedulesPending$ should return a list of schedules pending creation', () => {
    const expectedValue = [{ id: '422875' }, { id: '741292' }];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getAiSchedulesPending, <any>expectedValue);

    const subject = TestBed.inject(SchedulesFacade);

    const emits = [];
    subject.aiSchedulesPending$.subscribe((drawing) => emits.push(drawing));

    expect(emits[0]).toEqual(expectedValue);
  });

  describe('createAiDesignationsSuccess$', () => {
    it('should emit when designations were created successfully', () => {
      const subject = TestBed.inject(SchedulesFacade);
      const emits = [];

      subject.createAiDesignationsSuccess$.subscribe((success) => emits.push(success));

      actions$.next(
        AiDesignationsActions.createAiDesignationsSuccess({
          drawingId: 'drawing-123',
          description: 'Test Description',
          listId: 'list-123',
        })
      );

      expect(emits[0]).toEqual({
        drawingId: 'drawing-123',
        description: 'Test Description',
        listId: 'list-123',
        type: '[AI Designations] Create AI Designations Success',
      });
    });
  });

  describe('loadSchedulesSuccess$', () => {
    it('should emit when schedules are loaded', () => {
      const expectedValue = <any>[{ id: '422875' }, { id: '741292' }];
      const subject = TestBed.inject(SchedulesFacade);
      const emits = [];

      subject.loadSchedulesSuccess$.subscribe((success) => emits.push(success));

      actions$.next(
        AiDesignationsActions.loadSchedulesSuccess({
          schedules: expectedValue,
        })
      );

      expect(emits[0]).toEqual({ schedules: expectedValue, type: '[AI Designations] Load Schedules Success' });
    });
  });

  describe('loadSchedulesFailed$', () => {
    it('should emit when loading schedules fail', () => {
      const subject = TestBed.inject(SchedulesFacade);
      const emits = [];

      subject.loadSchedulesFailed$.subscribe((success) => emits.push(success));

      actions$.next(AiDesignationsActions.loadSchedulesFailed());

      expect(emits[0]).toEqual({ type: '[AI Designations] Load Schedules Failed' });
    });
  });

  describe('createAiDesignationsFailed$', () => {
    it('should emit when designations were NOT created successfully', () => {
      const subject = TestBed.inject(SchedulesFacade);
      const emits = [];

      subject.createAiDesignationsFailed$.subscribe((success) => emits.push(success));

      actions$.next(
        AiDesignationsActions.createAiDesignationsFailed({
          correlationId: 'correlationId-123',
          description: 'Test Description',
          errorMessage: 'Error occurred',
        })
      );

      expect(emits[0]).toEqual({
        correlationId: 'correlationId-123',
        description: 'Test Description',
        errorMessage: 'Error occurred',
        type: '[AI Designations] Create AI Designations Failed',
      });
    });
  });

  describe('getAiDesignationsNoResultsFound$', () => {
    it('should emit when getting AI designations results in no results found', () => {
      const subject = TestBed.inject(SchedulesFacade);
      const emits = [];

      subject.getAiDesignationsNoResultsFound$.subscribe((action) => emits.push(action));

      actions$.next(
        AiDesignationsActions.getAiDesignationsNoResultsFound({
          drawingId: 'drawing-456',
          itemId: 'item-789',
        })
      );

      expect(emits[0]).toEqual({
        drawingId: 'drawing-456',
        itemId: 'item-789',
        type: '[AI Designations] Get AI Designations No Results Found',
      });
    });
  });

  describe('getAiDesignationsFailed$', () => {
    it('should emit when getting AI designations fails', () => {
      const subject = TestBed.inject(SchedulesFacade);
      const emits = [];

      subject.getAiDesignationsFailed$.subscribe((action) => emits.push(action));

      actions$.next(
        AiDesignationsActions.getAiDesignationsFailed({
          drawingId: 'drawing-999',
          itemId: 'item-888',
          errorMessage: 'Failed to fetch designations',
        })
      );

      expect(emits[0]).toEqual({
        drawingId: 'drawing-999',
        itemId: 'item-888',
        errorMessage: 'Failed to fetch designations',
        type: '[AI Designations] Get AI Designations failed',
      });
    });
  });

  it('aiSelectedDrawing$ should return the selected drawing as an observable', () => {
    const expectedValue = { id: 'drawing-123' };
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getAiSelectedDrawing, <any>expectedValue);

    const subject = TestBed.inject(SchedulesFacade);

    const emits = [];
    subject.aiSelectedDrawing$.subscribe((drawing) => emits.push(drawing));

    expect(emits[0]).toEqual(expectedValue);
  });

  it('aiSchedulesPending should return a list of schedules', () => {
    const expectedValue = <any>[{ id: 'schedule-1' }, { id: 'schedule-2' }];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getAiSchedulesPending, expectedValue);

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.aiSchedulesPending()).toEqual(expectedValue);
  });

  it('loadedSchedules should return a list of schedules', () => {
    const expectedValue = <any>[{ id: 'schedule-1' }, { id: 'schedule-2' }];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getLoadedSchedules, expectedValue);

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.loadedSchedules()).toEqual(expectedValue);
  });

  it('schedulesLoaded should return true if the schedules are loaded', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getSchedulesLoaded, true);

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.schedulesLoaded()).toEqual(true);
  });

  it('loadingInProgress should return true if schedules loading in Progress', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getLoadingInProgress, true);

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.loadingInProgress()).toEqual(true);
  });

  it('aiSchedulesCreated should return a list of schedules created', () => {
    const expectedValue = <any>[{ id: 'schedule-1' }, { id: 'schedule-2' }];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getAiSchedulesCreated, expectedValue);

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.aiSchedulesCreated()).toEqual(expectedValue);
  });

  it('aiSchedulesInProgress should return a list of drawing ids of get ai schedules in progress', () => {
    const expectedValue = <any>['test_1234', 'test_5678'];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getAiSchedulesInProgress, expectedValue);

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.aiSchedulesInProgress()).toEqual(expectedValue);
  });

  it('currentSchedule should return the current schedule in progress', () => {
    const expectedValue = <any>['test_1234'];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getCurrentSchedule, expectedValue);

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.currentSchedule()).toEqual(expectedValue);
  });

  it('showAISchedulesPreviewPanel should true if the panel should be shown', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getShowAISchedulesPreviewPanel, true);

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.showAISchedulesPreviewPanel()).toEqual(true);
  });

  it('aiSelectedDrawing should return a signal of the selected drawing', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getAiSelectedDrawing, <any>{ id: 'drawing-123' });

    const subject = TestBed.inject(SchedulesFacade);

    expect(subject.aiSelectedDrawing()).toEqual({ id: 'drawing-123' });
  });

  it('getAiDesignations should dispatch orchestrateGetAiDesignations action', () => {
    const subject = TestBed.inject(SchedulesFacade);
    const aiDesignationsRequest: AiDesignationsOrchestrationRequest = {
      snapshotImageUrl: 'testurl',
      correlationId: '',
      drawingId: 'Test 1234',
      estimateId: '1098765',
    };

    subject.getAiDesignations(aiDesignationsRequest);

    expect(store.dispatch).toHaveBeenCalledWith(AiDesignationsActions.getAiDesignations({ aiDesignationsRequest }));
  });

  it('onaiDesignationsKeyChanged should dispatch aiDesignationKeyChanged action', () => {
    const subject = TestBed.inject(SchedulesFacade);

    subject.aiDesignationsKeyChanged('schedule-1', 'designation-1', 'New Key');

    expect(store.dispatch).toHaveBeenCalledWith(
      AiDesignationsActions.aiDesignationKeyChanged({
        scheduleId: 'schedule-1',
        designationId: 'designation-1',
        newKey: 'New Key',
      })
    );
  });

  it('onaiDesignationsDescriptionChanged should dispatch aiDesignationDescriptionChanged action', () => {
    const subject = TestBed.inject(SchedulesFacade);

    subject.aiDesignationsDescriptionChanged('schedule-1', 'designation-1', 'New Description');

    expect(store.dispatch).toHaveBeenCalledWith(
      AiDesignationsActions.aiDesignationDescriptionChanged({
        scheduleId: 'schedule-1',
        designationId: 'designation-1',
        newDescription: 'New Description',
      })
    );
  });

  describe('deleteAllSchedules', () => {
    it('should dispatch deleteAllSchedules action', () => {
      const subject = TestBed.inject(SchedulesFacade);
      subject.deleteAllSchedules();

      expect(store.dispatch).toHaveBeenCalledWith(AiDesignationsActions.deleteAllSchedules());
    });
  });

  describe('loadSchedules', () => {
    it('should dispatch a loadSchedules action', () => {
      const subject = TestBed.inject(SchedulesFacade);
      subject.loadSchedules('est_1234', [['Category1'], ['Category2']]);

      expect(store.dispatch).toHaveBeenCalledWith(
        AiDesignationsActions.loadSchedules({ listCategories: [['Category1'], ['Category2']], estimateId: 'est_1234' })
      );
    });
  });

  describe('updateScheduleCategory', () => {
    it('should dispatch updateScheduleCategory action', () => {
      const subject = TestBed.inject(SchedulesFacade);
      subject.updateScheduleCategory('12345', ScheduleCategory.ControlsAndSensors);

      expect(store.dispatch).toHaveBeenCalledWith(
        AiDesignationsActions.updateScheduleCategory({
          scheduleId: '12345',
          newCategory: ScheduleCategory.ControlsAndSensors,
        })
      );
    });
  });

  describe('createSchedulesComplete', () => {
    it('should dispatch createSchedulesComplete action', () => {
      const subject = TestBed.inject(SchedulesFacade);
      subject.createSchedulesComplete();

      expect(store.dispatch).toHaveBeenCalledWith(AiDesignationsActions.createSchedulesComplete());
    });
  });

  it('on createAiDesignations should dispatch createAiDesignations action', () => {
    const subject = TestBed.inject(SchedulesFacade);

    subject.createAiDesignationsAndContentList('est_1234', 'Estimating:Designations_est_1234', [
      {
        designations: [<any>{ id: 'des_567' }],
        contentList: <any>{ name: 'List 1' },
        drawingId: 'drawing_890',
      },
    ]);

    expect(store.dispatch).toHaveBeenCalledWith(
      AiDesignationsActions.createAiDesignationsAndContentList({
        estimateId: 'est_1234',
        listCategories: 'Estimating:Designations_est_1234',
        schedules: [
          {
            designations: [<any>{ id: 'des_567' }],
            contentList: <any>{ name: 'List 1' },
            drawingId: 'drawing_890',
          },
        ],
      })
    );
  });

  it('onShowHideAISChedulesPreviewPanelClicked should dispatch showAISchedulesPreviewPanel action', () => {
    const subject = TestBed.inject(SchedulesFacade);

    subject.onShowHideAISChedulesPreviewPanelClicked();

    expect(store.dispatch).toHaveBeenCalledWith(AiDesignationsActions.showAISchedulesPreviewPanel());
  });

  describe('deleteScannedSchedule', () => {
    it('should dispatch deleteScannedSchedule action', () => {
      const subject = TestBed.inject(SchedulesFacade);

      subject.deleteScannedSchedule('drawing-123', 'item-123');

      expect(store.dispatch).toHaveBeenCalledWith(
        AiDesignationsActions.deleteScannedSchedule({ drawingId: 'drawing-123', itemId: 'item-123' })
      );
    });
  });

  it('scheduleDrawingSelected should dispatch drawingSelected action', () => {
    const expectedDrawing = <any>{ id: 'drawing-123' };
    const subject = TestBed.inject(SchedulesFacade);

    subject.scheduleDrawingSelected(expectedDrawing);

    expect(store.dispatch).toHaveBeenCalledWith(AiDesignationsActions.drawingSelected({ drawing: expectedDrawing }));
  });

  it('showAISchedulesPreviewPanel signal should return value from getShowAISchedulesPreviewPanel', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(schedulesQuery.getShowAISchedulesPreviewPanel, true);

    const subject = TestBed.inject(SchedulesFacade);
    expect(subject.showAISchedulesPreviewPanel()).toEqual(true);
  });

  describe('createAiDesignationsHub', () => {
    it('should create the ai designations hub if not already created', () => {
      const subject = TestBed.inject(SchedulesFacade);

      subject.createAiDesignationsHub('12345', 'user_6789');

      expect(store.dispatch).toHaveBeenCalledWith(
        createSignalRHub({
          hubName: 'aiDesignationsHub',
          url: 'http://assembly.service?userId=user_6789&estimateId=12345',
          automaticReconnect: true,
        })
      );
    });
  });

  describe('createAiDesignationsHub', () => {
    it('should disconnect the ai designations hub', () => {
      const subject = TestBed.inject(SchedulesFacade);

      subject.disconnectAiDesignationsHub('12345', 'user_6789');

      expect(store.dispatch).toHaveBeenCalledWith(
        stopSignalRHub({
          hubName: 'aiDesignationsHub',
          url: 'http://assembly.service?userId=user_6789&estimateId=12345',
        })
      );
    });
  });

  describe('cancelAllScannedScehules', () => {
    it('should dispatch cancelAllScannedScehules action', () => {
      const subject = TestBed.inject(SchedulesFacade);
      subject.cancelAllScannedSchedules();
      expect(store.dispatch).toHaveBeenCalledWith(AiDesignationsActions.cancelAllScannedSchedules());
    });
  });
});
