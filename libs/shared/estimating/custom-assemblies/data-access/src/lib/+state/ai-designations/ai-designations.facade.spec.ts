import { TestBed } from '@angular/core/testing';
import {
  AiDesignationsOrchestrationRequest,
  ListCategories,
} from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Store } from '@ngrx/store';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { AiDesignationsFacade } from './ai-designations.facade';
import { AssembliesPartialState, AssembliesState } from '../assemblies.reducer';
import { provideMockActions } from '@ngrx/effects/testing';
import * as AiDesignationsActions from './ai-designations.actions';
import { aiDesignationsQuery } from './ai-designations.selectors';

describe('AiDesignationsFacade', () => {
  const initialState: AssembliesState = {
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
    aiSelectedDrawing: null
  };

  let store: MockStore<AssembliesPartialState>;

  let actions$: ReplaySubject<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [
        AiDesignationsFacade, 
        provideMockStore({ initialState }), 
        provideMockActions(() => actions$)
       ],
    });

    store = TestBed.inject(Store) as MockStore<AssembliesPartialState>;
    jest.spyOn(store, 'dispatch');
  });

  it('should be created', () => {
    const subject = TestBed.inject(AiDesignationsFacade);
    expect(subject).toBeTruthy();
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('aiSchedules$ should return a list of schedules', () => {
     const expectedValue = [
      { id: '422875'},
      { id: '741292' },
    ];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(aiDesignationsQuery.getAiSchedules, <any>expectedValue);

    const subject = TestBed.inject(AiDesignationsFacade);

    const emits = [];
    subject.aiSchedules$.subscribe((drawing) => emits.push(drawing));

    expect(emits[0]).toEqual(expectedValue);
  });

  it('aiSelectedDrawing$ should return the selected drawing as an observable', () => {
    const expectedValue = { id: 'drawing-123' };
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(aiDesignationsQuery.getAiSelectedDrawing, <any>expectedValue);

    const subject = TestBed.inject(AiDesignationsFacade);

    const emits = [];
    subject.aiSelectedDrawing$.subscribe((drawing) => emits.push(drawing));

    expect(emits[0]).toEqual(expectedValue);
  });

  it('aiDesignationsOrchestrationRequest$ should return the ai designation request as an observable', () => {
    const expectedValue: AiDesignationsOrchestrationRequest = {
      drawingSnapshotUrl: 'testurl',
      correlationId: '',         
      drawingId: "Test 1234",
      estimateId: '1098765',
    };
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(aiDesignationsQuery.getAiDesignationsOrchestrationRequest, expectedValue);

    const subject = TestBed.inject(AiDesignationsFacade);

    const emits = [];
    subject.aiDesignationsOrchestrationRequest$.subscribe((request) => emits.push(request));

    expect(emits[0]).toEqual(expectedValue);
  });

   it('aiSchedules should return a list of schedules', () => {
    const expectedValue = <any>[
      { id: 'schedule-1' },
      { id: 'schedule-2' },
    ];
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(aiDesignationsQuery.getAiSchedules, expectedValue);

    const subject = TestBed.inject(AiDesignationsFacade);

    expect(subject.aiSchedules()).toEqual(expectedValue);
  });

  it('showAISchedulesPreviewPanel should true if the panel should be shown', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(aiDesignationsQuery.getShowAISchedulesPreviewPanel, true);

    const subject = TestBed.inject(AiDesignationsFacade);

    expect(subject.showAISchedulesPreviewPanel()).toEqual(true);
  });

  it('aiSelectedDrawing should return a signal of the selected drawing', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(aiDesignationsQuery.getAiSelectedDrawing, <any>{ id: 'drawing-123' });

    const subject = TestBed.inject(AiDesignationsFacade);

    expect(subject.aiSelectedDrawing()).toEqual({ id: 'drawing-123' });
  });

  it('onScheduleSelected should dispatch startGetAIDesignations action', () => {
    const subject = TestBed.inject(AiDesignationsFacade);
     const aiDesignationsRequest: AiDesignationsOrchestrationRequest = {
          drawingSnapshotUrl: 'testurl',
          correlationId: '',         
          drawingId: "Test 1234",
          estimateId: '1098765',
        };

    subject.onScheduleSelected(aiDesignationsRequest);

    expect(store.dispatch).toHaveBeenCalledWith(
      AiDesignationsActions.startGetAiDesignations({ aiDesignationsRequest })
    );
  });

  it('onaiDesignationsDescriptionChanged should dispatch aiDesignationDescriptionChanged action', () => {
    const subject = TestBed.inject(AiDesignationsFacade);    

    subject.aiDesignationsDescriptionChanged('schedule-1', 'designation-1', 'New Description');

    expect(store.dispatch).toHaveBeenCalledWith(
      AiDesignationsActions.aiDesignationDescriptionChanged({ scheduleId: 'schedule-1', designationId: 'designation-1', newDescription: 'New Description' })
    );
  });

  it('onShowHideAISChedulesPreviewPanelClicked should dispatch showAISchedulesPreviewPanel action', () => {
    const subject = TestBed.inject(AiDesignationsFacade);

    subject.onShowHideAISChedulesPreviewPanelClicked();

    expect(store.dispatch).toHaveBeenCalledWith(
      AiDesignationsActions.showAISchedulesPreviewPanel()
    );
  });

   it('aiDrawingSelected should dispatch drawingSelected action', () => {
    const expectedDrawing = <any>{ id: 'drawing-123' };
    const subject = TestBed.inject(AiDesignationsFacade);

    subject.aiDrawingSelected(expectedDrawing);

    expect(store.dispatch).toHaveBeenCalledWith(
      AiDesignationsActions.drawingSelected({drawing: expectedDrawing})
    );
  });

  it('showAISchedulesPreviewPanel signal should return value from getShowAISchedulesPreviewPanel', () => {
    const storeMock = TestBed.inject(Store) as MockStore;
    storeMock.overrideSelector(aiDesignationsQuery.getShowAISchedulesPreviewPanel, true);
    
    const subject = TestBed.inject(AiDesignationsFacade);
    expect(subject.showAISchedulesPreviewPanel()).toEqual(true);
  });

});
