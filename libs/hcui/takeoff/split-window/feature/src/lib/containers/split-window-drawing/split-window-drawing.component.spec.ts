import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { TakeoffMode } from '@hcworkspace/hcui/takeoff/core/model';
import { UpdateTakeoffSagaRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';
import {
  PRIMARY_APPLICATION_WINDOW_NAME,
  SplitWindowDrawingFacade,
} from '@hcworkspace/hcui/takeoff/split-window/data-access';
import { AnnotationPersistencePreparationService } from '@hcworkspace/hcui/takeoff/util';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import {
  ActionType,
  AnnotationGroup,
  AnnotationGroupType,
  SnackbarNames,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationQuantityProcessor, Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MainGraphicalTakeoffComponent } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import {
  CancelRunData,
  SharedGraphicalTakeoffApi,
  TakeoffInProgress,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { DrawingCanvasSnackbarService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { MultiPageRunInfo } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SnackbarComponent, SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TakeoffAutomaticFittingService } from '@hcworkspace/takeoff/estimate/data-access';
import { Action } from '@ngrx/store';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { FeatureFlags } from '../../../../../split-window-flags';
import { PrimaryDrawingStateService } from '../../application-services/primary-drawing-state.service';
import { SplitWindowDrawingComponent } from './split-window-drawing.component';

describe('SplitWindowDrawingComponent', () => {
  let component: SplitWindowDrawingComponent;
  let fixture: ComponentFixture<SplitWindowDrawingComponent>;

  let annotationQuantityProcessor: AnnotationQuantityProcessor;
  let annotationsApi: AnnotationsApi;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let drawingCompareApi: DrawingCompareApi;
  let drawingsApi: DrawingsApi;
  let mepDialogService: MepDialogService;
  let primaryDrawingStateService: PrimaryDrawingStateService;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let splitWindowDrawingFacade: SplitWindowDrawingFacade;
  let takeoffAutomaticFittingService: TakeoffAutomaticFittingService;
  let annotationPersistencePreparationService: AnnotationPersistencePreparationService;
  let estimatesApi: EstimatesApi;
  let featureFlagsApi: FeatureFlagsApi;
  let flagStatusMap: { [key in keyof typeof FeatureFlags]?: boolean };

  beforeEach(() => {
    splitWindowDrawingFacade = MockService(SplitWindowDrawingFacade);
    spyOnAllFunctions(splitWindowDrawingFacade);
    splitWindowDrawingFacade.isWindowDrawingDetached$ = of(true);
    splitWindowDrawingFacade.linkLineItemAnnotationCompleted$ = new Subject<void>();
    splitWindowDrawingFacade.linkLineItemAnnotationFailed$ = new Subject<void>();
    splitWindowDrawingFacade.selectedLineItemToBeLinked$ = new Subject<{
      payload: {
        selectedLineItemId: string;
        itemDescription: string;
        lineItemType: AnnotationGroupType;
      };
    }>();
    splitWindowDrawingFacade.activeTakeoff$ = new Subject<{
      estimateLineItemId: string;
      measureType: ItemMeasureType;
      itemDescription: string;
      isAssembly: boolean;
      mode: TakeoffMode;
    }>();
    splitWindowDrawingFacade.deleteTakeoffFailed$ = new Subject<{ annotationGroupId: string }>();
    splitWindowDrawingFacade.deleteTakeoffCompleted$ = new Subject<void>();
    splitWindowDrawingFacade.finishTakeoffFromSplitTakeoff$ = new Subject<void>();
    splitWindowDrawingFacade.broadcastedSelectAnnotationByEstimateLineItemId$ = new Subject<{
      payload: { selectedLineItemId: string };
    }>();
    splitWindowDrawingFacade.broadcastedSetIsWindowDrawingDisabled$ = new Subject<{
      isWindowDrawingDisabled: boolean;
    }>();
    splitWindowDrawingFacade.broadcastedSetIsWindowDrawingLoaded$ = new Subject<{
      isWindowDrawingLoaded: boolean;
    }>();
    splitWindowDrawingFacade.takeoffQuantityCleared$ = new Subject<void>();
    splitWindowDrawingFacade.broadcastEndRunThroughCanvasManager$ = new Subject<
      Action<'[Split Window Drawing Broadcast] End Run Through Canvas Manager'>
    >();

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    drawingCompareApi = MockService(DrawingCompareApi, {
      isAlignmentInProgress: signal(false),
    });
    spyOnAllFunctions(drawingCompareApi);

    primaryDrawingStateService = MockService(PrimaryDrawingStateService);
    spyOnAllFunctions(primaryDrawingStateService);
    primaryDrawingStateService.selectedAnnotationGroup$ = new Subject<AnnotationGroup>();
    primaryDrawingStateService.selectedEstimateId$ = new Subject<string>();
    primaryDrawingStateService.selectedDrawing$ = new Subject<Drawing>();
    primaryDrawingStateService.currentAnnotation$ = new Subject<AnnotationGroup>();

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
      multiPageRunInfo$: new BehaviorSubject<MultiPageRunInfo>(null),
      startTakeoff: jest.fn(),
      clearTakeoffInProgress: jest.fn(),
      cancelRun: jest.fn(),
      endRun: jest.fn(),
    });

    takeoffAutomaticFittingService = MockService(TakeoffAutomaticFittingService);
    spyOnAllFunctions(takeoffAutomaticFittingService);

    annotationsApi = MockService(AnnotationsApi, {
      persistGroups: jest.fn(),
      linkedAnnotationGroupsDeletionRequiresHandling$: new Subject<AnnotationGroup>(),
      linkedAnnotationGroupsPersistenceRequiresHandling$: new Subject<AnnotationGroupPersistenceData>(),
    });

    drawingsApi = MockService(DrawingsApi, {
      selectDrawing: jest.fn(),
    });

    annotationPersistencePreparationService = MockService(AnnotationPersistencePreparationService);
    spyOnAllFunctions(annotationPersistencePreparationService);

    estimatesApi = MockService(EstimatesApi);

    flagStatusMap = {
      [FeatureFlags.TruEst_DEV_FaultToleranceUpdate]: false,
    };
    featureFlagsApi = MockService(FeatureFlagsApi, {
      featureFlagData$: EMPTY,
      getFlagStatus: jest.fn((flag) => signal(!!flagStatusMap[flag])),
    });

    TestBed.configureTestingModule({
      declarations: [
        SplitWindowDrawingComponent,
        MockDirective(SpinnerDirective),
        MockComponent(MainGraphicalTakeoffComponent),
        MockComponent(SnackbarComponent),
      ],
      providers: [
        { provide: AnnotationQuantityProcessor, useValue: annotationQuantityProcessor },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: MepDialogService, useValue: mepDialogService },
        { provide: PrimaryDrawingStateService, useValue: primaryDrawingStateService },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: SplitWindowDrawingFacade, useValue: splitWindowDrawingFacade },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: AnnotationPersistencePreparationService, useValue: annotationPersistencePreparationService },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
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

    it('should call window.self.close when isWindowDrawingDetached$ emits false and focus window opened with PRIMARY_APPLICATION_WINDOW_NAME', () => {
      splitWindowDrawingFacade.isWindowDrawingDetached$ = of(false);
      const windowCloseSpy = jest.spyOn(window.self, 'close').mockReturnValue(null);
      const windowFocusSpy = { focus: jest.fn() };
      jest.spyOn(window, 'open').mockReturnValue(windowFocusSpy as unknown as Window);

      initComponent();

      expect(windowCloseSpy).toHaveBeenCalled();
      expect(window.open).toHaveBeenCalledWith('', PRIMARY_APPLICATION_WINDOW_NAME);
    });

    it(`should not call window.self.close when isWindowDrawingDetached$ emits true and don't call focus window opened with PRIMARY_APPLICATION_WINDOW_NAME`, () => {
      splitWindowDrawingFacade.isWindowDrawingDetached$ = of(true);
      const windowCloseSpy = jest.spyOn(window.self, 'close').mockReturnValue(null);

      initComponent();

      expect(windowCloseSpy).not.toHaveBeenCalled();
    });

    it('should set canvas takeoff in progress and drawingSnackbarService to toggleAnnotationLink with manualCountTakeoffAnnotation when lineItemType is manualCountTakeoff', () => {
      initComponent();

      const selectedLineItemToBeLinked = {
        payload: {
          selectedLineItemId: 'selectLineItemId',
          itemDescription: 'description',
          lineItemType: AnnotationGroupType.manualCountTakeoff,
        },
      };

      (
        splitWindowDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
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
        canDraw: false,
      });

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(true);
    });

    it('should set canvas takeoff in progress and drawingSnackbarService to toggleAnnotationLink with lengthTakeoffAnnotation when lineItemType is lengthTakeoff', () => {
      initComponent();

      const selectedLineItemToBeLinked = {
        payload: {
          selectedLineItemId: 'selectLineItemId',
          itemDescription: 'description',
          lineItemType: AnnotationGroupType.lengthTakeoff,
        },
      };

      (
        splitWindowDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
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
        canDraw: false,
      });

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(true);
    });

    describe('stateService.selectedDrawing$ subscription', () => {
      it('should call splitWindowDrawingFacade.selectDrawing with drawing id when a drawing is selected', () => {
        const mockDrawing = {
          id: 'test-drawing-id',
          name: 'Test Drawing',
          isDigitalDrawing: true,
        } as Drawing;

        initComponent();

        (sharedGraphicalTakeoffApi.multiPageRunInfo$ as BehaviorSubject<MultiPageRunInfo>).next(null);

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next(mockDrawing);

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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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
          canDraw: true,
        });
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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
          canDraw: true,
        });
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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

          (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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
          canDraw: true,
        });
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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
          canDraw: true,
        });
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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
          canDraw: true,
        });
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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

        (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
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

    it('should close drawingSnackbarService and spinner when linkLineItemAnnotationCompleted$ emits', () => {
      initComponent();
      component.isSpinnerVisible = true;
      fixture.detectChanges();

      (splitWindowDrawingFacade.linkLineItemAnnotationCompleted$ as Subject<void>).next(null);

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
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

    describe('currentAnnotation$', () => {
      it('it should call windowDrawingFacade.setCurrentAnnotationGroup on currentAnnotation changed', () => {
        initComponent();
        let annotation = {
          id: 'test-group-id',
          estimateLineItemId: 'test-takeoff-id',
          annotations: [],
          sourceName: 'recepticle',
        } as AnnotationGroup;

        (primaryDrawingStateService.currentAnnotation$ as BehaviorSubject<AnnotationGroup>).next(annotation);

        expect(splitWindowDrawingFacade.setCurrentAnnotationGroup).toHaveBeenCalledWith(annotation);
      });
    });
  });

  describe('linkedAnnotationGroupsPersistenceRequiresHandling$', () => {
    it('should call commitTakeoff on coreTakeoffFacade when takeoffInProgress is true', () => {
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

    it('should not call commitTakeoff when takeoffInProgress is false', () => {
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
      jest.spyOn(sharedGraphicalTakeoffApi, 'takeoffInProgress').mockReturnValue(undefined);

      initComponent();

      linkedAnnotationGroupsPersistenceRequiresHandling$.next(annotationGroupPersistenceData);

      expect(splitWindowDrawingFacade.commitTakeoff).not.toHaveBeenCalled();
    });

    describe('saveAnnotationGroups', () => {
      it('should call updateTakeoffWithSaga when isUpdateFaultToleranceEnabled is true', () => {
        flagStatusMap[FeatureFlags.TruEst_DEV_FaultToleranceUpdate] = true;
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
          annotationDeleteTargets: [],
          actionType,
        };
        const updateTakeoffSagaRequest = {
          annotationGroups: [annotationGroupToUpdate],
          estimateId: 'estimateId',
          estimateLineItemQuantityUpdates: [
            {
              estimateLineItemId: 'estimateLineItemId',
              count: 10,
              length: 0,
            },
          ],
        } as UpdateTakeoffSagaRequest;
        jest
          .spyOn(annotationPersistencePreparationService, 'prepareAnnotationGroupsForPersistence')
          .mockReturnValue(updateTakeoffSagaRequest);
        const updateTakeoffWithSagaSpy = jest.spyOn(splitWindowDrawingFacade, 'updateTakeoffWithSaga');

        estimatesApi.selectedEstimateId = signal('estimateId');
        const linkedAnnotationGroupsPersistenceRequiresHandling$ =
          annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

        linkedAnnotationGroupsPersistenceRequiresHandling$.next(allData as AnnotationGroupPersistenceData);

        expect(annotationPersistencePreparationService.prepareAnnotationGroupsForPersistence).toHaveBeenCalledWith(
          allData,
          'estimateId'
        );
        expect(updateTakeoffWithSagaSpy).toHaveBeenCalledWith(updateTakeoffSagaRequest, ActionType.addToRun);
      });

      it('should call updateLineItemsByChangingAnnotationGroups and persistGroups when isUpdateFaultToleranceEnabled is false', () => {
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
          annotationDeleteTargets: [],
          actionType,
        };
        const linkageResult = {
          unlinkedPersistenceData: {
            groupsToSave: [],
            groupIdsToDelete: [],
            annotationDeleteTargets: [],
            actionType,
          } as AnnotationGroupPersistenceData,
          linkedPersistenceData: [
            {
              itemIds: ['estimateLineItemId'],
              annotationDetails: {
                annotationGroup: annotationGroupToUpdate,
                countedCount: 10,
                countedLength: 0,
              },
              actionType: actionType,
            },
          ],
        };
        jest
          .spyOn(annotationPersistencePreparationService, 'prepareAnnotationGroupsByLinkage')
          .mockReturnValue(linkageResult);
        const linkedAnnotationGroupsPersistenceRequiresHandling$ =
          annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$ as Subject<AnnotationGroupPersistenceData>;

        const updateLineItemsSpy = jest.spyOn(splitWindowDrawingFacade, 'updateLineItemsByChangingAnnotationGroups');
        const persistGroupsSpy = jest.spyOn(annotationsApi, 'persistGroups');
        estimatesApi.selectedEstimateId = signal('estimateId');

        linkedAnnotationGroupsPersistenceRequiresHandling$.next(allData as AnnotationGroupPersistenceData);
        expect(annotationPersistencePreparationService.prepareAnnotationGroupsByLinkage).toHaveBeenCalledWith(allData);
        expect(updateLineItemsSpy).toHaveBeenCalledWith(linkageResult.linkedPersistenceData, actionType);
        expect(persistGroupsSpy).toHaveBeenCalledWith(linkageResult.unlinkedPersistenceData);
      });
    });
  });

  describe('linkedAnnotationGroupsDeletionRequiresHandling$', () => {
    it('should delete the linked annotation groups', () => {
      const annotationGroupToDelete = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        estimateLineItemId: 'estimateLineItemId',
      } as AnnotationGroup;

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
  });

  describe('onAnnotationLinkBtnClicked', () => {
    let groupQuantities: Quantities;
    let annotationGroup: AnnotationGroup;
    let selectedLineItemToBeLinked;

    beforeEach(() => {
      initComponent();
      groupQuantities = {
        countedCount: 3,
        countedLength: 3.5,
      } as Quantities;

      annotationGroup = {
        id: 'test-group-id',
        estimateLineItemId: 'test-takeoff-id',
        annotations: [],
        sourceName: 'recepticle',
        multiPageId: null,
      } as AnnotationGroup;

      selectedLineItemToBeLinked = {
        payload: {
          selectedLineItemId: 'selectLineItemId',
          itemDescription: 'description',
          lineItemType: AnnotationGroupType.manualCountTakeoff,
        },
      };

      (
        splitWindowDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
          payload: {
            selectedLineItemId: string;
            itemDescription: string;
            lineItemType: AnnotationGroupType;
          };
        }>
      ).next(selectedLineItemToBeLinked);
      jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(groupQuantities);
      (primaryDrawingStateService.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(annotationGroup);
    });

    it('should make visible the spinner', () => {
      component.onAnnotationLinkBtnClicked();

      expect(component.isSpinnerVisible).toEqual(true);
    });

    it('should call getGroupQuantities with selectedAnnotationGroup', () => {
      component.onAnnotationLinkBtnClicked();

      expect(annotationQuantityProcessor.getGroupQuantities).toHaveBeenCalledWith(annotationGroup);
    });

    it('should call linkLineItemAnnotation from splitWindowDrawingFacade for a non-MPR item', () => {
      component.onAnnotationLinkBtnClicked();

      expect(splitWindowDrawingFacade.linkLineItemAnnotation).toHaveBeenCalledWith({
        estimateLineItemId: selectedLineItemToBeLinked.payload.selectedLineItemId,
        measurementId: annotationGroup.id,
        estimateId: annotationGroup.estimateId,
        count: groupQuantities.countedCount,
        length: groupQuantities.countedLength,
        itemDescription: selectedLineItemToBeLinked.payload.itemDescription,
        annotationSourceName: annotationGroup.sourceName,
      });
    });

    it('should call linkLineItemAnnotation from splitWindowDrawingFacade for an MPR item', () => {
      const mprAnnotationGroup = {
        ...annotationGroup,
        multiPageId: 'multiPage123',
      };

      (primaryDrawingStateService.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(
        mprAnnotationGroup
      );

      component.onAnnotationLinkBtnClicked();

      expect(splitWindowDrawingFacade.linkLineItemAnnotation).toHaveBeenCalledWith({
        estimateLineItemId: selectedLineItemToBeLinked.payload.selectedLineItemId,
        measurementId: mprAnnotationGroup.multiPageId,
        estimateId: mprAnnotationGroup.estimateId,
        count: groupQuantities.countedCount,
        length: groupQuantities.countedLength,
        itemDescription: selectedLineItemToBeLinked.payload.itemDescription,
        annotationSourceName: mprAnnotationGroup.sourceName,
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
      jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(groupQuantities);

      const selectedAnnotationGroup = {
        id: 'annotationGroupId',
        multiPageId: 'multiPageId',
        estimateId: 'estimateId',
        sourceName: 'recepticle',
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

      (primaryDrawingStateService.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(
        selectedAnnotationGroup
      );

      (
        splitWindowDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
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

      component.onAnnotationLinkBtnClicked();

      expect(component.isSpinnerVisible).toBe(true);
      expect(linkLineItemAnnotationSpy).toHaveBeenCalledWith({
        estimateLineItemId: 'estimateLineItemId',
        measurementId: 'multiPageId',
        estimateId: 'estimateId',
        count: 3,
        length: 5.5,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
        drawingId: 'revision-1',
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
      jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(groupQuantities);

      const selectedAnnotationGroup = {
        id: 'annotationGroupId',
        estimateId: 'estimateId',
        sourceName: 'recepticle',
        drawingId: 'drawing-1',
        annotations: [],
      } as any;

      initComponent();

      (primaryDrawingStateService.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(
        selectedAnnotationGroup
      );

      (
        splitWindowDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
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

      component.onAnnotationLinkBtnClicked();

      expect(component.isSpinnerVisible).toBe(true);
      expect(linkLineItemAnnotationSpy).toHaveBeenCalledWith({
        estimateLineItemId: 'estimateLineItemId',
        measurementId: 'annotationGroupId',
        estimateId: 'estimateId',
        count: 2,
        length: 3.5,
        itemDescription: 'itemDescription',
        annotationSourceName: 'recepticle',
        drawingId: 'drawing-1',
      });
    });

    it('should show spinner when link button is clicked', () => {
      const annotationQuantityProcessor = TestBed.inject(AnnotationQuantityProcessor);
      const groupQuantities = {
        countedCount: 1,
        countedLength: 1.0,
      } as Quantities;
      jest.spyOn(annotationQuantityProcessor, 'getGroupQuantities').mockReturnValue(groupQuantities);

      initComponent();
      const selectedAnnotationGroup = {
        id: 'annotationGroupId',
        drawingId: 'drawingId',
        estimateId: 'estimateId',
        sourceName: 'recepticle',
        annotations: [],
      } as any;
      (primaryDrawingStateService.selectedAnnotationGroup$ as BehaviorSubject<AnnotationGroup>).next(
        selectedAnnotationGroup
      );

      (
        splitWindowDrawingFacade.selectedLineItemToBeLinked$ as Subject<{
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

      component.onAnnotationLinkBtnClicked();

      expect(component.isSpinnerVisible).toBe(true);
    });
  });

  describe('onAnnotationLinkCancelled', () => {
    it('should close the snackbar by calling toggleAnnotationLink in drawingSnackbarService with false and calling cancelLinkAnnotation in windowDrawingFacade', () => {
      initComponent();

      component.onAnnotationLinkCancelled();

      expect(drawingCanvasSnackbarService.toggleAnnotationLink).toHaveBeenCalledWith(false);
      expect(splitWindowDrawingFacade.cancelLinkAnnotation).toHaveBeenCalled();
    });

    it('should allow subsequent selection of annotations for different item type in the canvas', () => {
      initComponent();

      component.onAnnotationLinkCancelled();

      expect(sharedGraphicalTakeoffApi.clearTakeoffInProgress).toHaveBeenCalled();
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

    (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
      id: '2',
      isDigitalDrawing: true,
    } as Drawing);

    expect(splitWindowDrawingFacade.cancelTakeoff).toHaveBeenCalledWith();
  });

  it('should not cancel takeoff if multi page run is active', () => {
    initComponent();

    (sharedGraphicalTakeoffApi.multiPageRunInfo$ as Subject<MultiPageRunInfo>).next(<any>{
      multiPageId: 'multi-page-id',
    });

    (primaryDrawingStateService.selectedDrawing$ as Subject<Drawing>).next({
      id: '2',
      isDigitalDrawing: true,
    } as Drawing);

    expect(splitWindowDrawingFacade.cancelTakeoff).not.toHaveBeenCalled();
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

  describe('mep-snackbar', () => {
    [null, undefined].forEach((selectedAnnotationGroup) => {
      it('should disable the link button if there is no annotation selected', () => {
        primaryDrawingStateService.selectedAnnotationGroup$ = of(selectedAnnotationGroup);

        drawingCanvasSnackbarService.annotationLinkConfig = {
          id: SnackbarNames.AnnotationLink,
        } as SnackbarConfig;
        const fixture = TestBed.createComponent(SplitWindowDrawingComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();
        const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent)).injector.get(SnackbarComponent);

        expect(mepSnackbar.isOkBtnDisabled).toEqual(true);
      });
    });

    it('should enable the link button if there is an annotation selected', () => {
      const annotationGroup: AnnotationGroup = { id: 'id1' } as AnnotationGroup;

      primaryDrawingStateService.selectedAnnotationGroup$ = of(annotationGroup);

      drawingCanvasSnackbarService.annotationLinkConfig = {
        id: SnackbarNames.AnnotationLink,
      } as SnackbarConfig;
      const fixture = TestBed.createComponent(SplitWindowDrawingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent)).injector.get(SnackbarComponent);

      expect(mepSnackbar.isOkBtnDisabled).toEqual(false);
    });

    it('should be visible if annotationLinkConfig is not null', () => {
      drawingCanvasSnackbarService.annotationLinkConfig = {
        id: SnackbarNames.AnnotationLink,
      } as SnackbarConfig;

      const fixture = TestBed.createComponent(SplitWindowDrawingComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();
      const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));

      expect(mepSnackbar).not.toBeNull();
    });

    [null, undefined].forEach((annotationLinkConfig) => {
      it(`should not be visible if annotationLinkConfig is ${annotationLinkConfig}`, () => {
        drawingCanvasSnackbarService.annotationLinkConfig = annotationLinkConfig;
        const fixture = TestBed.createComponent(SplitWindowDrawingComponent);
        const component = fixture.componentInstance;
        const mepSnackbar = fixture.debugElement.query(By.directive(SnackbarComponent));
        fixture.detectChanges();

        expect(mepSnackbar).toBeNull();
      });
    });
  });

  describe('broadcastEndRunThroughCanvasManager$', () => {
    it('should call sharedGraphicalTakeoffApi.endRun when broadcastEndRunThroughCanvasManager action is received', () => {
      const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
      const splitWindowDrawingFacade = TestBed.inject(SplitWindowDrawingFacade);
      const endRunSpy = jest.spyOn(sharedGraphicalTakeoffApi, 'endRun');
      initComponent();

      (splitWindowDrawingFacade.broadcastEndRunThroughCanvasManager$ as Subject<Action>).next({
        type: '[Split Window Drawing Broadcast] End Run Through Canvas Manager',
      });

      expect(endRunSpy).toHaveBeenCalled();
    });
  });
});
