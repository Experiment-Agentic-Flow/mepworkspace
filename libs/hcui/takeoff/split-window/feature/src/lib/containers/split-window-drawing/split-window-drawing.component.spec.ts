import {
  Component,
  EventEmitter,
  Output,
  provideZoneChangeDetection,
  signal,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { ActiveTakeoff, TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { TakeoffOrchestratorApi } from '@hcworkspace/hcui/takeoff/orchestrator/api';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import { AnnotationPersistencePreparationService } from '@hcworkspace/hcui/takeoff/shared/util';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitWindowDrawingFacade,
} from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  CrudOperation,
  ManualCountTakeoffAnnotationGroup,
  TakeoffAnnotationGroup,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  CancelRunData,
  SharedGraphicalTakeoffApi,
  TakeoffInProgress,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TextSearchFacade } from '@hcworkspace/shared/estimating/text-search/data-access';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { Action } from '@ngrx/store';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';
import { SplitWindowDrawingComponent } from './split-window-drawing.component';

@Component({
  selector: 'mep-drawing-compare-align-v2-container',
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class DrawingCompareAlignV2ContainerStubComponent {
  @Output() deactivateDrawingCompare = new EventEmitter();
  @Output() toggleSpinner = new EventEmitter();
}

describe('SplitWindowDrawingComponent', () => {
  let component: SplitWindowDrawingComponent;
  let fixture: ComponentFixture<SplitWindowDrawingComponent>;

  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsApi: AnnotationsApi;
  let drawingCompareApi: DrawingCompareApi;
  let drawingsApi: DrawingsApi;
  let mepDialogService: MepDialogService;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let textSearchFacade: TextSearchFacade;
  let textSearchApiService: TextSearchApiService;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;
  let takeoffAutomaticFittingService: TakeoffAutomaticFittingService;
  let annotationPersistencePreparationService: AnnotationPersistencePreparationService;
  let estimatesApi: EstimatesApi;
  let authenticateApi: AuthenticateApi;
  let takeoffOrchestratorApi: TakeoffOrchestratorApi;
  let coreTakeoffApi: CoreTakeoffApi;
  let autocountApi: AutocountApi;
  let schedulesApi: SchedulesApi;

  beforeEach(() => {
    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade, {
      isWindowDrawingDetached$: of(true),
      linkLineItemAnnotationCompleted$: new Subject<void>(),
      linkLineItemAnnotationFailed$: new Subject<void>(),
      selectedLineItemToBeLinked$: new BehaviorSubject<{
        payload: {
          selectedLineItemId: string;
          itemDescription: string;
          lineItemType: AnnotationGroupType;
        };
      }>(undefined),
      activeTakeoff$: new Subject<{
        estimateLineItemId: string;
        measureType: ItemMeasureType;
        itemDescription: string;
        isAssembly: boolean;
        mode: TakeoffMode;
      }>(),
      deleteTakeoffFailed$: new Subject<{ annotationGroupId: string }>(),
      deleteTakeoffCompleted$: new Subject<void>(),
      finishTakeoffFromSplitTakeoff$: new Subject<void>(),
      broadcastedSelectAnnotationByEstimateLineItemId$: new Subject<{ payload: { selectedLineItemId: string } }>(),
      broadcastedSetIsWindowDrawingDisabled$: new Subject<{ isWindowDrawingDisabled: boolean }>(),
      broadcastedSetIsWindowDrawingLoaded$: new Subject<{ isWindowDrawingLoaded: boolean }>(),
      takeoffQuantityCleared$: new Subject<void>(),
      isTwoStageCommit$: new BehaviorSubject<boolean>(false),
      broadcastCommitGraphicalTakeoff$: new Subject<Action<any>>(),
      cancelLinkAnnotation: jest.fn(),
      cancelTakeoff: jest.fn(),
      combineWindowDrawing: jest.fn(),
      linkLineItemAnnotation: jest.fn(),
      updateTakeoff: jest.fn(),
      selectDrawing: jest.fn(),
      setIsWindowDrawingDetached: jest.fn(),
      setIsWindowDrawingLoaded: jest.fn(),
      startDeleteTakeoff: jest.fn(),
      toggleTakeoff: jest.fn(),
    });

    drawingCompareApi = MockService(DrawingCompareApi, {
      isAlignmentInProgress: signal(false),
    });
    spyOnAllFunctions(drawingCompareApi);

    annotationQuantityProcessor = MockService(AnnotationQuantityProcessor);
    spyOnAllFunctions(annotationQuantityProcessor);

    mepDialogService = MockService(MepDialogService, {
      deleteConfirmation: () => ({
        afterClosed$: EMPTY,
      }),
    });

    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get cancelRunSuccess$() {
        return EMPTY;
      },
      get takeoffInProgress() {
        return signal(undefined);
      },
      takeoffInProgressQty: signal(undefined),
      multiPageRunInfo$: new BehaviorSubject<MultiPageRunInfo>(null),
      startTakeoff: jest.fn(),
      clearTakeoffInProgress: jest.fn(),
      cancelRun: jest.fn(),
      commitTakeoff: jest.fn(),
    });

    textSearchApiService = MockService(TextSearchApiService, {
      isSearchTextVisible: signal(false),
      toggleSearchText: jest.fn(),
    });

    textSearchFacade = MockService(TextSearchFacade, {
      isSearchTextVisible: signal(false),
      toggleSearchText: jest.fn(),
    });

    takeoffAutomaticFittingService = MockService(TakeoffAutomaticFittingService);
    spyOnAllFunctions(takeoffAutomaticFittingService);

    annotationsApi = MockService(AnnotationsApi, {
      persistGroups: jest.fn(),
      linkedAnnotationGroupsDeletionRequiresHandling$: new Subject<TakeoffAnnotationGroup>(),
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
    });

    drawingsApi = MockService(DrawingsApi, {
      selectDrawing: jest.fn(),
      selectedDrawing$: new Subject<Drawing>(),
    });

    annotationPersistencePreparationService = MockService(AnnotationPersistencePreparationService);
    spyOnAllFunctions(annotationPersistencePreparationService);

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimateId$: new Subject<string>(),
    });

    authenticateApi = MockService(AuthenticateApi, {
      userId$: new Subject<string>(),
    });

    takeoffOrchestratorApi = MockService(TakeoffOrchestratorApi, {
      createTakeoffHubConnection: jest.fn(),
      disconnectTakeoffHub: jest.fn(),
    });

    coreTakeoffApi = MockService(CoreTakeoffApi, {
      takeoffStarted$: new Subject<ActiveTakeoff>(),
    });

    autocountApi = MockService(AutocountApi, {
      get selectedSearch() {
        return signal(null);
      },
      registerReviewPanelTemplate: jest.fn(),
      clearReviewPanelTemplate: jest.fn(),
    });

    schedulesApi = MockService(SchedulesApi, {
      get loadedSchedules() {
        return signal([]);
      },
    });

    TestBed.configureTestingModule({
      declarations: [
        SplitWindowDrawingComponent,
        MockDirective(SpinnerDirective),
        MockComponent(MainGraphicalTakeoffComponent),
        DrawingCompareAlignV2ContainerStubComponent,
      ],
      providers: [
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: TextSearchApiService, useValue: textSearchApiService },
        { provide: TextSearchFacade, useValue: textSearchFacade },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: AnnotationPersistencePreparationService, useValue: annotationPersistencePreparationService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: TakeoffOrchestratorApi, useValue: takeoffOrchestratorApi },
        { provide: CoreTakeoffApi, useValue: coreTakeoffApi },
        { provide: AutocountApi, useValue: autocountApi },
        { provide: SchedulesApi, useValue: schedulesApi },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(SplitWindowDrawingComponent, {
        set: {
          providers: [
            {
              provide: TakeoffAutomaticFittingService,
              useValue: takeoffAutomaticFittingService,
            },
          ],
        },
      })
      .compileComponents();

    fixture = undefined;
    component = undefined;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  function initComponent() {
    fixture = TestBed.createComponent(SplitWindowDrawingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(component).toBeTruthy();
    expect(splitWindowDrawingFacade.setIsWindowDrawingDetached).toHaveBeenCalled();
  });

  describe('constructor', () => {
    it('should call setIsWindowDrawingDetached', () => {
      initComponent();

      expect(splitWindowDrawingFacade.setIsWindowDrawingDetached).toHaveBeenCalled();
    });

    it('should call selectDrawing from drawingsApi with selectedDrawingId when window.stateOptions contains selectedDrawingId', () => {
      const mockDrawingId = 'test-drawing-123';
      window['stateOptions'] = { selectedDrawingId: mockDrawingId };

      initComponent();

      expect(drawingsApi.selectDrawing).toHaveBeenCalledWith(mockDrawingId);

      delete window['stateOptions'];
    });

    it('should not call drawingsApi.selectDrawing when window.stateOptions is undefined', () => {
      initComponent();

      expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();

      delete window['stateOptions'];
    });

    it('should not call drawingsApi.selectDrawing when window.stateOptions does not contain drawingId', () => {
      window['stateOptions'] = { someOtherProperty: 'value' };

      initComponent();

      expect(drawingsApi.selectDrawing).not.toHaveBeenCalled();

      delete window['stateOptions'];
    });

    it('should call toggleSearchText when window.stateOptions contains a different isSearchTextVisible value', () => {
      window['stateOptions'] = { isSearchTextVisible: true };

      initComponent();

      expect(textSearchApiService.toggleSearchText).toHaveBeenCalledTimes(1);

      delete window['stateOptions'];
    });

    it('should not call toggleSearchText when window.stateOptions has the same isSearchTextVisible value', () => {
      window['stateOptions'] = { isSearchTextVisible: false };

      initComponent();

      expect(textSearchApiService.toggleSearchText).not.toHaveBeenCalled();

      delete window['stateOptions'];
    });

    it('should call window.self.close when isWindowDrawingDetached$ emits false and focus window opened with PRIMARY_APPLICATION_WINDOW_NAME', () => {
      splitWindowDrawingFacade.isWindowDrawingDetached$ = of(false);
      const windowCloseSpy = jest.spyOn(window.self, 'close').mockReturnValue(null);
      const windowFocusSpy = { focus: jest.fn() };
      jest.spyOn(window, 'open').mockReturnValue(windowFocusSpy as unknown as Window);

      initComponent();

      expect(windowCloseSpy).toHaveBeenCalled();
      expect(window.open).toHaveBeenCalledWith('', PRIMARY_APPLICATION_WINDOW_NAME);
    });

    it('should always write isSearchTextVisible false to returnStateOptions on main window when isWindowDrawingDetached$ emits false', () => {
      splitWindowDrawingFacade.isWindowDrawingDetached$ = of(false);
      jest.spyOn(window.self, 'close').mockReturnValue(null);
      const mainWindow: any = { focus: jest.fn(), returnStateOptions: undefined };
      jest.spyOn(window, 'open').mockReturnValue(mainWindow as unknown as Window);

      initComponent();

      expect(mainWindow.returnStateOptions).toEqual({ isSearchTextVisible: false });
    });

    it(`should not call window.self.close when isWindowDrawingDetached$ emits true and don't call focus window opened with PRIMARY_APPLICATION_WINDOW_NAME`, () => {
      splitWindowDrawingFacade.isWindowDrawingDetached$ = of(true);
      const windowCloseSpy = jest.spyOn(window.self, 'close').mockReturnValue(null);

      initComponent();

      expect(windowCloseSpy).not.toHaveBeenCalled();
    });

    it('should set start graphical takeoff for count takeoff', () => {
      initComponent();

      const selectedLineItemToBeLinked = {
        payload: {
          selectedLineItemId: 'selectLineItemId',
          itemDescription: 'description',
          lineItemType: AnnotationGroupType.manualCountTakeoff,
        },
      };

      (
        splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
          payload: {
            selectedLineItemId: string;
            itemDescription: string;
            lineItemType: AnnotationGroupType;
          };
        }>
      ).next(selectedLineItemToBeLinked);

      expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
        takeoffId: selectedLineItemToBeLinked.payload.selectedLineItemId,
        itemDescription: 'description',
        annotationGroupType: AnnotationGroupType.manualCountTakeoff,
        isLinkToEstimatingStep: true,
        presentation: 'primary',
      } as TakeoffInProgress);
    });

    it('should start graphical takeoff for length takeoff', () => {
      initComponent();

      const selectedLineItemToBeLinked = {
        payload: {
          selectedLineItemId: 'selectLineItemId',
          itemDescription: 'description',
          lineItemType: AnnotationGroupType.lengthTakeoff,
        },
      };

      (
        splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
          payload: {
            selectedLineItemId: string;
            itemDescription: string;
            lineItemType: AnnotationGroupType;
          };
        }>
      ).next(selectedLineItemToBeLinked);

      expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
        takeoffId: selectedLineItemToBeLinked.payload.selectedLineItemId,
        itemDescription: 'description',
        annotationGroupType: AnnotationGroupType.lengthTakeoff,
        isLinkToEstimatingStep: true,
        presentation: 'primary',
      } as TakeoffInProgress);
    });

    describe('drawingsApi.selectedDrawing$ subscription', () => {
      it('should call splitWindowDrawingFacade.selectDrawing with drawing id when a drawing is selected', () => {
        const mockDrawing = {
          id: 'test-drawing-id',
          name: 'Test Drawing',
          isDigitalDrawing: true,
        } as Drawing;

        initComponent();

        (sharedGraphicalTakeoffApi.multiPageRunInfo$ as BehaviorSubject<MultiPageRunInfo>).next(null);

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next(mockDrawing);

        expect(splitWindowDrawingFacade.selectDrawing).toHaveBeenCalledWith(mockDrawing.id);
      });
    });

    describe('setRunOnTakeoffStarted', () => {
      it('should call canvas manager setTakeoffTool with Count takeoff when starting takeoff with measure type count and is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: estimateLineItemId,
          itemDescription: 'test',
          annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          isLinkToEstimatingStep: false,
          presentation: 'secondary',
        } as TakeoffInProgress);
      });

      it('should call canvas manager setTakeoffTool with Length takeoff when starting takeoff with measure type length and is a digital drawing ', () => {
        initComponent();

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: estimateLineItemId,
          itemDescription: 'test',
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
          isLinkToEstimatingStep: false,
          presentation: 'secondary',
        } as TakeoffInProgress);
      });

      it('should NOT call canvas manager setTakeoffTool when starting takeoff and is NOT digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: false,
        } as Drawing);

        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it('should NOT call canvas manager setTakeoffTool when starting takeoff and takeoff mode is edit', () => {
        initComponent();
        component.isPrimaryDrawingDisabled = true;

        const estimateLineItemId = '1';

        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Edit,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      [
        { measureType: ItemMeasureType.Length, isAssembly: true },
        { measureType: ItemMeasureType.Count, isAssembly: false },
      ].forEach((testCase) => {
        it(`should call takeoffAutomaticFittingService.initFittingsGeneration on setTakeoffTool when starting takeoff with measureType:${testCase.measureType}, isAssembly:${testCase.isAssembly}`, () => {
          initComponent();

          const activeTakeOff = {
            estimateLineItemId: '1',
            measureType: testCase.measureType,
            itemDescription: 'test',
            isAssembly: testCase.isAssembly,
            mode: TakeoffMode.Add,
          };

          (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
            id: '1',
            isDigitalDrawing: false,
          } as Drawing);

          (
            splitWindowDrawingFacade.activeTakeoff$ as Subject<{
              estimateLineItemId: string;
              measureType: ItemMeasureType;
              itemDescription: string;
              isAssembly: boolean;
              mode: TakeoffMode;
            }>
          ).next(activeTakeOff);

          expect(takeoffAutomaticFittingService.initFittingsGeneration).toHaveBeenCalledWith(
            testCase.measureType,
            activeTakeOff.isAssembly
          );
        });
      });

      it('should call takeoffAutomaticFittingService.initFittingsGeneration when activeTakeoff$ emits with TakeoffMode.Add', () => {
        initComponent();

        const estimateLineItemId = '1';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(takeoffAutomaticFittingService.initFittingsGeneration).toHaveBeenCalledWith(
          activeTakeOff.measureType,
          true
        );
      });

      it('should not call takeoffAutomaticFittingService.initFittingsGeneration when activeTakeoff$ emits with mode other than TakeoffMode.Add', () => {
        initComponent();

        const estimateLineItemId = '1';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Edit,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        expect(takeoffAutomaticFittingService.initFittingsGeneration).not.toHaveBeenCalled();
      });
    });

    describe('linkedDesignation effect', () => {
      it('should call autocountApi.registerReviewPanelTemplate when a linked designation is present', () => {
        jest.spyOn(autocountApi, 'selectedSearch').mockReturnValue({
          isAutoScheduleDetection: true,
          name: 'DES-1',
        } as any);
        jest.spyOn(schedulesApi, 'loadedSchedules').mockReturnValue([
          {
            listCategories: ['Estimating:Designations'],
            designations: [{ key: 'DES-1', description: 'Designation 1' }],
          },
        ] as any);

        initComponent();

        expect(autocountApi.registerReviewPanelTemplate).toHaveBeenCalledWith(
          expect.objectContaining({
            onDrawAndClose: expect.any(Function),
            onDrawAndContinue: expect.any(Function),
          })
        );

        const { onDrawAndClose, onDrawAndContinue } = (autocountApi.registerReviewPanelTemplate as jest.Mock).mock
          .calls[0][0];
        expect(() => onDrawAndClose({ items: [] })).not.toThrow();
        expect(() => onDrawAndContinue({ items: [] })).not.toThrow();
      });

      it('should call autocountApi.clearReviewPanelTemplate when no linked designation is present', () => {
        initComponent();

        expect(autocountApi.clearReviewPanelTemplate).toHaveBeenCalled();
      });
    });

    describe('createRunOnTakeoffStartedForDesignation', () => {
      it('should call startTakeoff with presentation none when takeoffStarted$ emits with TakeoffMode.Add and a linked designation is present', () => {
        jest.spyOn(autocountApi, 'selectedSearch').mockReturnValue({
          isAutoScheduleDetection: true,
          name: 'DES-1',
        } as any);
        jest.spyOn(schedulesApi, 'loadedSchedules').mockReturnValue([
          {
            listCategories: ['Estimating:Designations'],
            designations: [{ key: 'DES-1', description: 'Designation 1' }],
          },
        ] as any);

        initComponent();

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);

        (coreTakeoffApi.takeoffStarted$ as Subject<ActiveTakeoff>).next({
          mode: TakeoffMode.Add,
          measureType: ItemMeasureType.Count,
          description: 'test designation',
          id: 'item-1',
        } as ActiveTakeoff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith(
          expect.objectContaining({
            presentation: 'none',
            annotationGroupType: AnnotationGroupType.manualCountTakeoff,
            isLinkToEstimatingStep: false,
          })
        );
      });

      it('should NOT call startTakeoff when takeoffStarted$ emits with TakeoffMode.Add but no linked designation is present', () => {
        initComponent();

        (coreTakeoffApi.takeoffStarted$ as Subject<ActiveTakeoff>).next({
          mode: TakeoffMode.Add,
          measureType: ItemMeasureType.Count,
          description: 'test',
          id: 'item-1',
        } as ActiveTakeoff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });

      it('should NOT call startTakeoff when takeoffStarted$ emits with mode other than TakeoffMode.Add even when a linked designation is present', () => {
        jest.spyOn(autocountApi, 'selectedSearch').mockReturnValue({
          isAutoScheduleDetection: true,
          name: 'DES-1',
        } as any);
        jest.spyOn(schedulesApi, 'loadedSchedules').mockReturnValue([
          {
            listCategories: ['Estimating:Designations'],
            designations: [{ key: 'DES-1', description: 'Designation 1' }],
          },
        ] as any);

        initComponent();

        (coreTakeoffApi.takeoffStarted$ as Subject<ActiveTakeoff>).next({
          mode: TakeoffMode.Edit,
          measureType: ItemMeasureType.Count,
          description: 'test',
          id: 'item-1',
        } as ActiveTakeoff);

        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
      });
    });

    describe('resetRunOnTakeoffFinished', () => {
      it('should call sharedGraphicalTakeoffApi.cancelRun and takeoffAutomaticFittingService.finalizeFittingGeneration when finishTakeoffFromSplitTakeoff$ emits', () => {
        initComponent();

        expect(sharedGraphicalTakeoffApi.cancelRun).not.toHaveBeenCalled();
        expect(takeoffAutomaticFittingService.finalizeFittingGeneration).not.toHaveBeenCalled();

        (splitWindowDrawingFacade.finishTakeoffFromSplitTakeoff$ as Subject<void>).next(null);

        expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(true);
        expect(takeoffAutomaticFittingService.finalizeFittingGeneration).toHaveBeenCalled();
      });
    });

    describe('resetRunOnTakeoffQuantityCleared', () => {
      it('should reset takeoff by calling canvasManager setTakeoffTool on count quantity cleared from panel when is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);
        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitWindowDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: estimateLineItemId,
          itemDescription: 'test',
          annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          isLinkToEstimatingStep: false,
          presentation: 'secondary',
        } as TakeoffInProgress);
      });

      it('should reset takeoff by calling canvasManager setTakeoffTool on length quantity cleared from panel when is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Length,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);
        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitWindowDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: estimateLineItemId,
          itemDescription: 'test',
          annotationGroupType: AnnotationGroupType.lengthTakeoff,
          isLinkToEstimatingStep: false,
          presentation: 'secondary',
        } as TakeoffInProgress);
      });

      it('should reset takeoff by calling canvasManager setTakeoffTool on count quantity cleared from panel when is a digital drawing', () => {
        initComponent();

        const estimateLineItemId = '1';
        const activeTakeOff = {
          estimateLineItemId,
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);
        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitWindowDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(sharedGraphicalTakeoffApi.startTakeoff).toHaveBeenCalledWith({
          takeoffId: estimateLineItemId,
          itemDescription: 'test',
          annotationGroupType: AnnotationGroupType.manualCountTakeoff,
          isLinkToEstimatingStep: false,
          presentation: 'secondary',
        } as TakeoffInProgress);
      });

      it('should call takeoffAutomaticFittingService.clearSolutions() on count quantity cleared from panel', () => {
        initComponent();

        const activeTakeOff = {
          estimateLineItemId: '1',
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: true,
        } as Drawing);
        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitWindowDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(takeoffAutomaticFittingService.clearSolutions).toHaveBeenCalled();
      });

      it('should not call  canvasManager setTakeoffTool and call takeoffAutomaticFittingService.clearSolutions() on count quantity cleared from panel when is not a digital drawing', () => {
        initComponent();

        const activeTakeOff = {
          estimateLineItemId: '1',
          measureType: ItemMeasureType.Count,
          itemDescription: 'test',
          isAssembly: true,
          mode: TakeoffMode.Add,
        };

        (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
          id: '1',
          isDigitalDrawing: false,
        } as Drawing);
        (
          splitWindowDrawingFacade.activeTakeoff$ as Subject<{
            estimateLineItemId: string;
            measureType: ItemMeasureType;
            itemDescription: string;
            isAssembly: boolean;
            mode: TakeoffMode;
          }>
        ).next(activeTakeOff);

        (splitWindowDrawingFacade.takeoffQuantityCleared$ as BehaviorSubject<void>).next(null);

        expect(sharedGraphicalTakeoffApi.startTakeoff).not.toHaveBeenCalled();
        expect(takeoffAutomaticFittingService.clearSolutions).toHaveBeenCalled();
      });

      describe('handleCancelRunSuccess', () => {
        it('should cancel takeoff when cancel from context menu', () => {
          jest
            .spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get')
            .mockReturnValue(of({ isExternal: false } as CancelRunData));

          initComponent();

          expect(splitWindowDrawingFacade.cancelTakeoff).toHaveBeenCalled();
        });

        it('should cancel takeoff when cancel with escape key', () => {
          jest
            .spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get')
            .mockReturnValue(of({ isExternal: undefined, groupId: 'group-id' } as CancelRunData));

          initComponent();

          expect(splitWindowDrawingFacade.cancelTakeoff).toHaveBeenCalled();
        });

        it('should not cancel takeoff if takeoff not cancelled from context menu or escape key', () => {
          jest
            .spyOn(sharedGraphicalTakeoffApi, 'cancelRunSuccess$', 'get')
            .mockReturnValue(of({ isExternal: true } as CancelRunData));

          initComponent();

          expect(splitWindowDrawingFacade.cancelTakeoff).not.toHaveBeenCalled();
        });
      });

      it('should close spinner when linkLineItemAnnotationCompleted$ emits', () => {
        initComponent();
        component.isSpinnerVisible = true;
        fixture.detectChanges();

        (splitWindowDrawingFacade.linkLineItemAnnotationCompleted$ as Subject<void>).next(null);

        expect(component.isSpinnerVisible).toEqual(false);
      });

      it('should close the spinner when link LineItem to Annotation failed', () => {
        initComponent();
        component.isSpinnerVisible = true;
        fixture.detectChanges();

        (splitWindowDrawingFacade.linkLineItemAnnotationFailed$ as Subject<void>).next(null);

        expect(component.isSpinnerVisible).toEqual(false);
      });

      it('should close the spinner when delete takeoff failed', () => {
        initComponent();
        component.isSpinnerVisible = true;
        fixture.detectChanges();

        (splitWindowDrawingFacade.deleteTakeoffFailed$ as Subject<{ annotationGroupId: string }>).next({
          annotationGroupId: '1',
        });

        expect(component.isSpinnerVisible).toEqual(false);
      });

      it('should close the spinner when delete takeoff completed', () => {
        initComponent();
        component.isSpinnerVisible = true;
        fixture.detectChanges();

        (splitWindowDrawingFacade.deleteTakeoffCompleted$ as Subject<void>).next(null);

        expect(component.isSpinnerVisible).toEqual(false);
      });

      it('should set selectedEstimateLineItemId$ with the new selected estimate line item id value from the broadcastedSelectAnnotationByEstimateLineItemId action', () => {
        initComponent();
        const selectedLineItemId = 'selected_line_item_id';

        (
          splitWindowDrawingFacade.broadcastedSelectAnnotationByEstimateLineItemId$ as Subject<{
            payload: { selectedLineItemId: string };
          }>
        ).next({ payload: { selectedLineItemId: selectedLineItemId } });

        const results = [];
        component.selectedEstimateLineItemId$.subscribe((result) => {
          results.push(result);
        });
        expect(results[0]).toBe(selectedLineItemId);
      });
    });

    describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
      describe('when takeoff is in progress', () => {
        describe('when creating new takeoff', () => {
          it('should call commitTakeoff on CoreTakeoffApi', () => {
            const annotationGroup = {
              id: 'annotationGroupId',
              estimateId: 'estimateId',
              estimateLineItemId: 'estimateLineItemId',
            } as AnnotationGroup;
            const annotationGroupPersistenceData = {
              groupsToSave: [annotationGroup],
              groupIdsToDelete: [],
            } as AnnotationGroupPersistenceData;

            const linkedAnnotationGroupsPersistenceRequiresHandling$ =
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

            jest.spyOn(splitWindowDrawingFacade, 'commitTakeoff');
            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: 'takeoff-id',
            } as TakeoffInProgress);

            initComponent();

            linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

            expect(splitWindowDrawingFacade.commitTakeoff).toHaveBeenCalledTimes(1);
            expect(splitWindowDrawingFacade.commitTakeoff).toHaveBeenCalledWith([annotationGroup]);
          });
        });

        describe('when linking existing takeoff', () => {
          it('should make visible the spinner', () => {
            const groupQuantities = {
              countedCount: 3,
              countedLength: 3.5,
            } as Quantities;

            const annotationGroup = {
              id: 'test-group-id',
              estimateLineItemId: 'test-takeoff-id',
              annotations: [],
              sourceName: 'receptacle',
              multiPageId: null,
            } as AnnotationGroup;

            const selectedLineItemToBeLinked = {
              payload: {
                selectedLineItemId: 'selectLineItemId',
                itemDescription: 'description',
                lineItemType: AnnotationGroupType.manualCountTakeoff,
              },
            };

            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: selectedLineItemToBeLinked.payload.selectedLineItemId,
            } as TakeoffInProgress);

            (
              splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
                payload: {
                  selectedLineItemId: string;
                  itemDescription: string;
                  lineItemType: AnnotationGroupType;
                };
              }>
            ).next(selectedLineItemToBeLinked);
            jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue(groupQuantities);

            initComponent();

            (
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>
            ).next({ groupsToSave: [annotationGroup] } as AnnotationGroupPersistenceData);

            expect(component.isSpinnerVisible).toEqual(true);
          });

          it('should call getMeasurementQuantities with selectedAnnotationGroup', () => {
            const groupQuantities = {
              countedCount: 3,
              countedLength: 3.5,
            } as Quantities;

            const annotationGroup = {
              id: 'test-group-id',
              estimateLineItemId: 'test-takeoff-id',
              annotations: [],
              sourceName: 'receptacle',
              multiPageId: null,
            } as AnnotationGroup;

            const selectedLineItemToBeLinked = {
              payload: {
                selectedLineItemId: 'selectLineItemId',
                itemDescription: 'description',
                lineItemType: AnnotationGroupType.manualCountTakeoff,
              },
            };

            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: selectedLineItemToBeLinked.payload.selectedLineItemId,
            } as TakeoffInProgress);

            (
              splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
                payload: {
                  selectedLineItemId: string;
                  itemDescription: string;
                  lineItemType: AnnotationGroupType;
                };
              }>
            ).next(selectedLineItemToBeLinked);
            jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue(groupQuantities);

            initComponent();

            (
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>
            ).next({ groupsToSave: [annotationGroup] } as AnnotationGroupPersistenceData);

            expect(annotationQuantityProcessor.getMeasurementQuantities).toHaveBeenCalledWith(annotationGroup);
          });

          it('should call linkLineItemAnnotation from splitWindowDrawingFacade for a non-MPR item', () => {
            const groupQuantities = {
              countedCount: 3,
              countedLength: 3.5,
            } as Quantities;

            const annotationGroup = {
              id: 'test-group-id',
              estimateLineItemId: 'test-takeoff-id',
              annotations: [],
              sourceName: 'receptacle',
              multiPageId: null,
            } as ManualCountTakeoffAnnotationGroup;

            const selectedLineItemToBeLinked = {
              payload: {
                selectedLineItemId: 'selectLineItemId',
                itemDescription: 'description',
                lineItemType: AnnotationGroupType.manualCountTakeoff,
              },
            };

            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: selectedLineItemToBeLinked.payload.selectedLineItemId,
            } as TakeoffInProgress);

            (
              splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
                payload: {
                  selectedLineItemId: string;
                  itemDescription: string;
                  lineItemType: AnnotationGroupType;
                };
              }>
            ).next(selectedLineItemToBeLinked);
            jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue(groupQuantities);

            initComponent();

            (
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>
            ).next({ groupsToSave: [annotationGroup] } as AnnotationGroupPersistenceData);

            expect(splitWindowDrawingFacade.linkLineItemAnnotation).toHaveBeenCalledWith({
              estimateLineItemId: selectedLineItemToBeLinked.payload.selectedLineItemId,
              measurementId: annotationGroup.id,
              estimateId: annotationGroup.estimateId,
              count: groupQuantities.countedCount,
              length: groupQuantities.countedLength,
              itemDescription: selectedLineItemToBeLinked.payload.itemDescription,
              annotationSourceName: annotationGroup.sourceName,
              annotationGroupsToSave: [annotationGroup],
            });
          });

          it('should call linkLineItemAnnotation from splitWindowDrawingFacade for an MPR item', () => {
            const groupQuantities = {
              countedCount: 3,
              countedLength: 3.5,
            } as Quantities;

            const annotationGroup = {
              id: 'test-group-id',
              estimateLineItemId: 'test-takeoff-id',
              annotations: [{ multiDrawingLink: { allCounts: [{ revisionId: 'first-drawing-id' }] } }],
              sourceName: 'receptacle',
              multiPageId: 'multiPage123',
            } as ManualCountTakeoffAnnotationGroup;

            const selectedLineItemToBeLinked = {
              payload: {
                selectedLineItemId: 'selectLineItemId',
                itemDescription: 'description',
                lineItemType: AnnotationGroupType.manualCountTakeoff,
              },
            };

            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: 'selectLineItemId',
            } as TakeoffInProgress);

            (
              splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
                payload: {
                  selectedLineItemId: string;
                  itemDescription: string;
                  lineItemType: AnnotationGroupType;
                };
              }>
            ).next(selectedLineItemToBeLinked);
            jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue(groupQuantities);

            initComponent();

            (
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>
            ).next({ groupsToSave: [annotationGroup] } as AnnotationGroupPersistenceData);

            expect(splitWindowDrawingFacade.linkLineItemAnnotation).toHaveBeenCalledWith({
              estimateLineItemId: 'selectLineItemId',
              measurementId: annotationGroup.multiPageId,
              estimateId: annotationGroup.estimateId,
              count: groupQuantities.countedCount,
              length: groupQuantities.countedLength,
              itemDescription: 'description',
              annotationSourceName: annotationGroup.sourceName,
              drawingId: 'first-drawing-id',
              annotationGroupsToSave: [annotationGroup],
            });
          });

          it('should call linkLineItemAnnotation with correct drawingId when annotation has multiPageId and multiDrawingLink', () => {
            const splitWindowDrawingFacade = TestBed.inject(SplitWindowDrawingFacade);
            const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
            const linkLineItemAnnotationSpy = jest.spyOn(splitWindowDrawingFacade, 'linkLineItemAnnotation');

            const groupQuantities = {
              countedCount: 3,
              countedLength: 5.5,
            } as Quantities;
            jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue(groupQuantities);

            const selectedAnnotationGroup = {
              id: 'annotationGroupId',
              multiPageId: 'multiPageId',
              estimateId: 'estimateId',
              sourceName: 'receptacle',
              drawingId: 'drawing-1',
              annotations: [
                {
                  multiDrawingLink: {
                    allCounts: [{ revisionId: 'revision-1' }],
                  },
                },
              ],
            } as any;

            initComponent();

            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: 'estimateLineItemId',
            } as TakeoffInProgress);

            (
              splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
                payload: {
                  selectedLineItemId: string;
                  itemDescription: string;
                  lineItemType: AnnotationGroupType;
                };
              }>
            ).next({
              payload: {
                selectedLineItemId: 'estimateLineItemId',
                itemDescription: 'itemDescription',
                lineItemType: AnnotationGroupType.manualCountTakeoff,
              },
            });

            (
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>
            ).next({ groupsToSave: [selectedAnnotationGroup] } as AnnotationGroupPersistenceData);

            expect(component.isSpinnerVisible).toBe(true);
            expect(linkLineItemAnnotationSpy).toHaveBeenCalledWith({
              estimateLineItemId: 'estimateLineItemId',
              measurementId: 'multiPageId',
              estimateId: 'estimateId',
              count: 3,
              length: 5.5,
              itemDescription: 'itemDescription',
              annotationSourceName: 'receptacle',
              drawingId: 'revision-1',
              annotationGroupsToSave: [selectedAnnotationGroup],
            });
          });

          it('should call linkLineItemAnnotation with original drawingId when annotation has no multiPageId', () => {
            const splitWindowDrawingFacade = TestBed.inject(SplitWindowDrawingFacade);
            const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
            const linkLineItemAnnotationSpy = jest.spyOn(splitWindowDrawingFacade, 'linkLineItemAnnotation');

            const groupQuantities = {
              countedCount: 2,
              countedLength: 3.5,
            } as Quantities;
            jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue(groupQuantities);

            const selectedAnnotationGroup = {
              id: 'annotationGroupId',
              estimateId: 'estimateId',
              sourceName: 'receptacle',
              drawingId: 'drawing-1',
              annotations: [],
            } as any;

            initComponent();

            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: 'estimateLineItemId',
            } as TakeoffInProgress);

            (
              splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
                payload: {
                  selectedLineItemId: string;
                  itemDescription: string;
                  lineItemType: AnnotationGroupType;
                };
              }>
            ).next({
              payload: {
                selectedLineItemId: 'estimateLineItemId',
                itemDescription: 'itemDescription',
                lineItemType: AnnotationGroupType.manualCountTakeoff,
              },
            });

            (
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>
            ).next({ groupsToSave: [selectedAnnotationGroup] } as AnnotationGroupPersistenceData);

            expect(component.isSpinnerVisible).toBe(true);
            expect(linkLineItemAnnotationSpy).toHaveBeenCalledWith({
              estimateLineItemId: 'estimateLineItemId',
              measurementId: 'annotationGroupId',
              estimateId: 'estimateId',
              count: 2,
              length: 3.5,
              itemDescription: 'itemDescription',
              annotationSourceName: 'receptacle',
              drawingId: 'drawing-1',
              annotationGroupsToSave: [selectedAnnotationGroup],
            });
          });

          it('should show spinner when link button is clicked', () => {
            const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
            const groupQuantities = {
              countedCount: 1,
              countedLength: 1.0,
            } as Quantities;
            jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue(groupQuantities);

            initComponent();

            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: 'estimateLineItemId',
            } as TakeoffInProgress);

            const selectedAnnotationGroup = {
              id: 'annotationGroupId',
              drawingId: 'drawingId',
              estimateId: 'estimateId',
              sourceName: 'receptacle',
              annotations: [],
            } as any;

            (
              splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
                payload: {
                  selectedLineItemId: string;
                  itemDescription: string;
                  lineItemType: AnnotationGroupType;
                };
              }>
            ).next({
              payload: {
                selectedLineItemId: 'estimateLineItemId',
                itemDescription: 'itemDescription',
                lineItemType: AnnotationGroupType.manualCountTakeoff,
              },
            });

            component.isSpinnerVisible = false;

            (
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>
            ).next({ groupsToSave: [selectedAnnotationGroup] } as AnnotationGroupPersistenceData);

            expect(component.isSpinnerVisible).toBe(true);
          });

          it('should not save annotation group when only link existing takeoff', () => {
            const annotationGroup = {
              id: 'annotationGroupId',
              estimateId: 'estimateId',
              estimateLineItemId: 'estimateLineItemId',
              drawingId: 'drawingId',
            } as ManualCountTakeoffAnnotationGroup;

            const groupQuantities = {
              countedCount: 3,
              countedLength: 3.5,
            } as Quantities;
            jest.spyOn(annotationQuantityProcessor, 'getMeasurementQuantities').mockReturnValue(groupQuantities);

            const linkedAnnotationGroupsPersistenceRequiresHandling$ =
              annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

            jest.spyOn(splitWindowDrawingFacade, 'commitTakeoff');
            jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue({
              takeoffId: 'estimateLineItemId',
              isLinkToEstimatingStep: true,
            } as TakeoffInProgress);

            const selectedLineItemToBeLinked = {
              payload: {
                selectedLineItemId: 'estimateLineItemId',
                itemDescription: 'description',
                lineItemType: AnnotationGroupType.manualCountTakeoff,
              },
            };
            (
              splitWindowDrawingFacade.selectedLineItemToBeLinked$ as BehaviorSubject<{
                payload: {
                  selectedLineItemId: string;
                  itemDescription: string;
                  lineItemType: AnnotationGroupType;
                };
              }>
            ).next(selectedLineItemToBeLinked);

            initComponent();

            linkedAnnotationGroupsPersistenceRequiresHandling$.next({
              groupsToSave: [annotationGroup],
              groupIdsToDelete: [],
            } as AnnotationGroupPersistenceData);

            expect(splitWindowDrawingFacade.commitTakeoff).not.toHaveBeenCalled();
            expect(splitWindowDrawingFacade.linkLineItemAnnotation).toHaveBeenCalledWith({
              estimateLineItemId: annotationGroup.estimateLineItemId,
              measurementId: annotationGroup.id,
              estimateId: annotationGroup.estimateId,
              count: groupQuantities.countedCount,
              length: groupQuantities.countedLength,
              itemDescription: selectedLineItemToBeLinked.payload.itemDescription,
              annotationSourceName: annotationGroup.sourceName,
              drawingId: annotationGroup.drawingId,
              annotationGroupsToSave: null,
            });
          });
        });
      });

      describe('when takeoff is NOT in progress', () => {
        it('should not call commitTakeoff', () => {
          const annotationGroup = {
            id: 'annotationGroupId',
            estimateId: 'estimateId',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup;

          const linkedAnnotationGroupsPersistenceRequiresHandling$ =
            annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

          jest.spyOn(splitWindowDrawingFacade, 'commitTakeoff');
          jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue(undefined);

          initComponent();

          linkedAnnotationGroupsPersistenceRequiresHandling$.next({
            groupsToSave: [annotationGroup],
            groupIdsToDelete: [],
          } as AnnotationGroupPersistenceData);

          expect(splitWindowDrawingFacade.commitTakeoff).not.toHaveBeenCalled();
        });

        it('should call splitWindowDrawingFacade.updateTakeoff', () => {
          initComponent();
          const annotationGroupToUpdate = {
            id: 'annotationGroupId',
            estimateId: 'estimateId',
            estimateLineItemId: 'estimateLineItemId',
          } as AnnotationGroup;

          const actionType = ActionType.addToRun;
          const allData: AnnotationGroupPersistenceData = {
            groupsToSave: [annotationGroupToUpdate],
            groupIdsToDelete: [],
            annotationsToDeleteInfo: [],
            actionType,
          };
          const updateTakeoffSagaRequest: UpdateTakeoffSagaRequest = {
            estimateId: 'estimateId',

            estimateLineItemQuantityUpdates: [
              {
                estimateLineItemId: 'estimateLineItemId',
                count: 10,
                length: 0,
              },
            ],
            annotationGroups: [
              {
                annotationGroup: annotationGroupToUpdate,
                crudOperation: CrudOperation.save,
              },
            ],
          } as UpdateTakeoffSagaRequest;
          jest
            .spyOn(annotationPersistencePreparationService, 'prepareAnnotationGroupsForPersistence')
            .mockReturnValue(updateTakeoffSagaRequest);
          const updateTakeoffSpy = jest.spyOn(splitWindowDrawingFacade, 'updateTakeoff');

          estimatesApi.selectedEstimateId = signal('estimateId');
          const linkedAnnotationGroupsPersistenceRequiresHandling$ =
            annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

          linkedAnnotationGroupsPersistenceRequiresHandling$.next(allData as AnnotationGroupPersistenceData);

          expect(annotationPersistencePreparationService.prepareAnnotationGroupsForPersistence).toHaveBeenCalledWith(
            allData,
            'estimateId'
          );
          expect(updateTakeoffSpy).toHaveBeenCalledWith(updateTakeoffSagaRequest);
        });
      });
    });

    describe('linkedAnnotationGroupsDeletionRequiresHandling$', () => {
      it('should delete the linked annotation groups', () => {
        const annotationGroupToDelete = {
          id: 'annotationGroupId',
          estimateId: 'estimateId',
          estimateLineItemId: 'estimateLineItemId',
        } as ManualCountTakeoffAnnotationGroup;

        const linkedAnnotationGroupsDeletionRequiresHandling$ =
          annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$ as Subject<AnnotationGroup>;
        jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(true) });

        initComponent();

        linkedAnnotationGroupsDeletionRequiresHandling$.next(annotationGroupToDelete as AnnotationGroup);

        expect(splitWindowDrawingFacade.startDeleteTakeoff).toHaveBeenCalledTimes(1);
        expect(splitWindowDrawingFacade.startDeleteTakeoff).toHaveBeenCalledWith(
          [annotationGroupToDelete.estimateLineItemId],
          [annotationGroupToDelete.id],
          annotationGroupToDelete.estimateId
        );
        expect(component.isSpinnerVisible).toEqual(true);
      });

      it('should not delete when dialog is dismissed', () => {
        const annotationGroupToDelete = {
          id: 'annotationGroupId',
          estimateId: 'estimateId',
          estimateLineItemId: 'estimateLineItemId',
        } as ManualCountTakeoffAnnotationGroup;

        const linkedAnnotationGroupsDeletionRequiresHandling$ =
          annotationsApi.linkedAnnotationGroupsDeletionRequiresHandling$ as Subject<AnnotationGroup>;
        jest.spyOn(mepDialogService, 'deleteConfirmation').mockReturnValue({ afterClosed$: of(false) });

        initComponent();

        linkedAnnotationGroupsDeletionRequiresHandling$.next(annotationGroupToDelete as AnnotationGroup);

        expect(splitWindowDrawingFacade.startDeleteTakeoff).not.toHaveBeenCalled();
      });
    });

    describe('drawing compare container rendering', () => {
      it('should not render the drawing compare container when alignment is not in progress', () => {
        (drawingCompareApi as any).isAlignmentInProgress = signal(false);

        initComponent();

        expect(fixture.debugElement.query(By.css('mep-drawing-compare-align-v2-container'))).toBeNull();
      });

      it('should render mep-drawing-compare-align-v2-container when alignment is in progress', () => {
        (drawingCompareApi as any).isAlignmentInProgress = signal(true);

        initComponent();

        expect(fixture.debugElement.query(By.css('mep-drawing-compare-align-v2-container'))).not.toBeNull();
      });
    });

    describe('onActivateDrawingCompareMode', () => {
      it('should set the spinner and drawing compare flag to true and disable Takeoff', () => {
        initComponent();

        component.onActivateDrawingCompareMode();

        expect(component.isSpinnerVisible).toEqual(true);
        expect(splitWindowDrawingFacade.toggleTakeoff).toHaveBeenCalledWith(true);
      });
    });

    describe('onDeactivateDrawingCompareMode', () => {
      it('should set the spinner and drawing compare flag to false and enable Takeoff', () => {
        initComponent();
        component.onDeactivateDrawingCompareMode();

        expect(component.isSpinnerVisible).toEqual(false);
        expect(splitWindowDrawingFacade.toggleTakeoff).toHaveBeenCalledWith(false);
      });
    });

    describe('onToggleSpinner', () => {
      [true, false].forEach((testCase) => {
        it(`should set spinner to ${testCase}`, () => {
          initComponent();
          component.onToggleSpinner(testCase);

          expect(component.isSpinnerVisible).toEqual(testCase);
        });
      });
    });

    describe('beforeUnloadHandler', () => {
      it('should call windowDrawingFacade.combineWindowDrawing', () => {
        initComponent();

        component.beforeUnloadHandler();

        expect(splitWindowDrawingFacade.combineWindowDrawing).toHaveBeenCalled();
      });

      it('should always write isSearchTextVisible false to returnStateOptions on main window', () => {
        initComponent();
        const mainWindow: any = { focus: jest.fn(), returnStateOptions: undefined };
        jest.spyOn(window, 'open').mockReturnValue(mainWindow as unknown as Window);

        component.beforeUnloadHandler();

        expect(mainWindow.returnStateOptions).toEqual({ isSearchTextVisible: false });
      });
    });

    describe('broadcastedSetIsWindowDrawingDisabled$', () => {
      [true, false].forEach((testCase) => {
        it('should set isWindowDrawingVisible based on the action payload', () => {
          initComponent();
          component.isPrimaryDrawingDisabled = !testCase;

          (
            splitWindowDrawingFacade.broadcastedSetIsWindowDrawingDisabled$ as Subject<{
              isWindowDrawingDisabled: boolean;
            }>
          ).next({ isWindowDrawingDisabled: testCase });

          expect(component.isPrimaryDrawingDisabled).toEqual(testCase);
        });
      });
    });

    it('should call cancelTakeoff from windowDrawingFacade when change drawing and no multi-page run is active', () => {
      initComponent();

      (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
        id: '2',
        isDigitalDrawing: true,
      } as Drawing);

      expect(splitWindowDrawingFacade.cancelTakeoff).toHaveBeenCalledWith();
      expect(splitWindowDrawingFacade.cancelLinkAnnotation).toHaveBeenCalledWith();
    });

    it('should not cancel takeoff if multi page run is active', () => {
      initComponent();

      (sharedGraphicalTakeoffApi.multiPageRunInfo$ as Subject<MultiPageRunInfo>).next(<any>{
        multiPageId: 'multi-page-id',
      });

      (drawingsApi.selectedDrawing$ as Subject<Drawing>).next({
        id: '2',
        isDigitalDrawing: true,
      } as Drawing);

      expect(splitWindowDrawingFacade.cancelTakeoff).not.toHaveBeenCalled();
      expect(splitWindowDrawingFacade.cancelLinkAnnotation).not.toHaveBeenCalledWith();
    });

    describe('ngAfterViewInit', () => {
      it('should call setIsWindowDrawingLoaded with true to notify the primary application', () => {
        initComponent();

        component.ngAfterViewInit();

        expect(splitWindowDrawingFacade.setIsWindowDrawingLoaded).toHaveBeenCalledWith(true);
      });

      it('should not subscribe to broadcastedSetIsWindowDrawingLoaded$ anymore (removed code)', () => {
        splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$ = new Subject<{
          isWindowDrawingLoaded: boolean;
        }>();
        const broadcastSpy = jest.spyOn(splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$, 'subscribe');

        initComponent();

        expect(broadcastSpy).not.toHaveBeenCalled();

        component.isPrimaryDrawingDisabled = false;
        (
          splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$ as Subject<{
            isWindowDrawingLoaded: boolean;
          }>
        ).next({ isWindowDrawingLoaded: true });

        expect(component.isPrimaryDrawingDisabled).toBe(false);
      });
    });

    describe('ngOnInit', () => {
      it('should create takeoff hub connection when selected estimate id and user id are emitted', () => {
        initComponent();
        const transactionId = component['transactionId'];

        (estimatesApi.selectedEstimateId$ as Subject<string>).next('estimate-id');
        (authenticateApi.userId$ as Subject<string>).next('user-id');

        expect(takeoffOrchestratorApi.createTakeoffHubConnection).toHaveBeenCalledWith(
          'estimate-id',
          'user-id',
          transactionId
        );
      });
    });

    describe('ngOnDestroy', () => {
      it('should disconnect takeoff hub and combine split window drawing', () => {
        initComponent();
        const transactionId = component['transactionId'];

        (estimatesApi.selectedEstimateId$ as Subject<string>).next('estimate-id');
        (authenticateApi.userId$ as Subject<string>).next('user-id');

        component.ngOnDestroy();

        expect(autocountApi.clearReviewPanelTemplate).toHaveBeenCalled();
        expect(takeoffOrchestratorApi.disconnectTakeoffHub).toHaveBeenCalledWith(
          'estimate-id',
          'user-id',
          transactionId
        );
        expect(splitWindowDrawingFacade.combineWindowDrawing).toHaveBeenCalled();
      });
    });

    describe('broadcastCommitGraphicalTakeoff$', () => {
      it('should commit graphical takeoff when broadcastCommitGraphicalTakeoff action is received', () => {
        const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
        const splitWindowDrawingFacade = TestBed.inject(SplitWindowDrawingFacade);
        const commitTakeoffSpy = jest.spyOn(sharedGraphicalTakeoffApi, 'commitTakeoff');
        initComponent();

        (splitWindowDrawingFacade.broadcastCommitGraphicalTakeoff$ as Subject<Action>).next({
          type: '[Split Window Drawing Broadcast] Commit Graphical Takeoff',
        });

        expect(commitTakeoffSpy).toHaveBeenCalled();
      });
    });
  });
});
