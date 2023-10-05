import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { StateService as CanvasStateService } from '@hcworkspace/shared/canvas-framework/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { PopupType, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import {
  AnnotationsFacade,
  AnnotationsService,
  CanvasCommandBuilder,
} from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AdderElevationPaneComponent,
  AnnotationFiltersService,
  AnnotationFlyoutComponent,
  AnnotationPropertiesComponent,
  CalibrateDrawingPaneComponent,
  CanvasAlertComponent,
  CreateWorkspacePopupComponent,
  DebugToolsPanelComponent,
  DetachedWindowService,
  QuantityPopupComponent,
  ScaleChangeNotificationPopUpComponent,
  ScalesService,
} from '@hcworkspace/shared/estimating/annotations/feature';
import {
  Annotation,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationGroupType,
  CountTakeoffAnnotation,
  DetachedMessage,
  MeasurementReportRequest,
  UngroupedAnnotation,
  defaultKnownLength,
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationSerializer,
  AnnotationsConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { AutoRenameDrawingsContainerComponent } from '@hcworkspace/shared/estimating/auto-rename/feature';
import {
  AutoCountSearchPopupComponent,
  AutoCountSearchResultComponent,
  AutoCountSidePanelComponent,
  AutocountRepeatSearchComponent,
} from '@hcworkspace/shared/estimating/autocount/feature';
import {
  Count,
  MatchSelection,
  PatternSearchArea,
  ResultsToDraw,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { AutomateTakeoffSidePanelComponent } from '@hcworkspace/shared/estimating/automate-takeoff/feature';
import { NOT_SET_SCALE_ID, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  ActiveCanvasService,
  CanvasManager,
  SaveWorkspaceCallbackData,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CANVAS_CALLBACK_NAME,
  CANVAS_CALLBACK_TYPE,
  COMMAND,
  CanvasCallback,
  CanvasCommand,
  LinkType,
  MultiPageRunInfo,
  RenameMenuOptions,
  TOOL_CATEGORY,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
  DxoPositionTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { AutoSelectDirective } from '@hcworkspace/shared/user-interface/auto-select';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TRANSLOCO_CONFIG, TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { DxPopupComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { using } from 'jasmine-test-cases';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { Message, MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, EMPTY, NEVER, Observable, ReplaySubject, Subject, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CanvasNavigationToolbarComponent } from '../../components/canvas-navigation-toolbar/canvas-navigation-toolbar.component';
import { CanvasComponent } from '../../components/canvas/canvas.component';
import { DrawingCompareSidePanelComponent } from '../../components/compare-drawing-side-panel/compare-drawing-side-panel.component';
import { CompareDrawingsListComponent } from '../../components/compare-drawings-list/compare-drawings-list.component';
import { HoverPanelComponent } from '../../components/hover-panel/hover-panel.component';
import { MainGraphicalTakeoffToolbarComponent } from '../../components/main-graphical-takeoff-toolbar/main-graphical-takeoff-toolbar.component';
import { RenameDrawingMenuComponent } from '../../components/rename-drawing-menu/rename-drawing-menu.component';
import { RenameDrawingComponent } from '../../components/rename-drawing/rename-drawing.component';
import {
  CanvasCallbackHandler,
  DataHandlerOptions,
  NotifyHandlerOptions,
} from '../../services/canvas-callback.handler';
import { DrawingCanvasSnackbarService } from '../../services/drawing-canvas-snackbar-service';
import { ExportService } from '../../services/export.service';
import { LinkedViewService } from '../../services/linked-view.service';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { ToolsProvider } from '../../services/tools.provider';
import { MainGraphicalTakeoffComponent } from './main-graphical-takeoff.component';

describe('MainGraphicalTakeoffComponent', () => {
  let component: MainGraphicalTakeoffComponent;
  let fixture: ComponentFixture<MainGraphicalTakeoffComponent>;
  let annotationSerializer: AnnotationSerializer;
  let annotationObjectInfo: AnnotationObjectInfo;
  let stateService: StateService;
  let canvasStateService: CanvasStateService;
  let annotationsFacade: AnnotationsFacade;
  let canvasCommandBuilder: CanvasCommandBuilder;
  let exportService: ExportService;
  let drawingsFacade: DrawingsFacade;
  let scalesService: ScalesService;
  let toolsProvider: ToolsProvider;
  let activeCanvasService: ActiveCanvasService;
  let canvasCallbackHandler: CanvasCallbackHandler;
  let canvasManager: CanvasManager;
  let estimatesFacade: EstimatesFacade;
  let toastService: MepToastService;
  let stylesFacade: StylesFacade;
  let linkedViewService: LinkedViewService;
  let annotationFiltersService: AnnotationFiltersService;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let multiWindowService: MultiWindowService;
  let annotationsService: AnnotationsService;
  let savedOverlaysService: SavedOverlaysService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let autoRenameFacade: AutoRenameFacade;
  let router: Router;
  let detachedWindowService: DetachedWindowService;

  beforeEach(async () => {
    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);
    (annotationSerializer.ungroup as jasmine.Spy).and.returnValue([]);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    exportService = MockService(ExportService);
    spyOnAllFunctions(exportService);
    (exportService.exportDrawingWithAnnotations as jasmine.Spy).and.callFake(() => Promise.resolve());

    multiWindowService = MockService(MultiWindowService);
    spyOn(multiWindowService, 'onMessage').and.returnValue(EMPTY as Observable<Message>);

    canvasCommandBuilder = MockService(CanvasCommandBuilder);

    router = MockService(Router);
    spyOnAllFunctions(router);

    detachedWindowService = MockService(DetachedWindowService);
    spyOnAllFunctions(detachedWindowService);

    stateService = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      activeDrawingScale$: EMPTY,
      currentDrawingScale$: EMPTY,
      enableAddersElevation$: of(true),
      currentAdderOrElevationValue$: of(null),
      allDrawings$: of([
        {
          id: 'mockDrawingId1',
          name: 'MockSVGDrawing',
          order: 1,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId3',
          name: 'MockSVGDrawing3',
          order: 3,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId2',
          name: 'MockSVGDrawing2',
          order: 2,
          isDigitalDrawing: true,
        },
        {
          id: 'mockDrawingId4',
          name: 'MockSVGDrawing4',
          order: 3,
          isDigitalDrawing: true,
        },
      ] as Drawing[]),
      allScales$: of([
        {
          id: 'scale1',
          name: "1' = 10 feet",
          screenLength: 1.0,
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
        },
      ]),
      allLayers$: of([]),
      selectedDrawing$: new BehaviorSubject<Drawing>({
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: 'scale1',
          name: "1' = 10 feet",
          screenLength: 1.0,
          screenUoM: {
            id: '5786b056abcf3357ba547080',
            name: 'Inches',
            abbreviation: 'In',
            isMetric: false,
          },
          drawingLength: 10.0,
          drawingUoM: {
            id: '57868145abcf3357ba547073',
            name: 'Feet',
            abbreviation: 'ft',
            isMetric: false,
          },
        },
        imagePath: 'mock-image-path',
        pngPath: 'mock-png-path',
      } as Drawing) as Observable<Drawing>,
      selectDrawing(drawingId: string) {},
      loadAllScales() {},
      canDeleteLinkedAnnotations() {},
      setScaleOnDrawing: jasmine.createSpy('setScaleOnDrawing') as any,
      saveCalibratedDrawingScale: jasmine.createSpy('saveCalibratedDrawingScale') as any,
      featureSaveOverlays$: of(false),
      canvasSettings$: of({
        verticalLength: 'Adder',
        adderValue: 15,
      } as CanvasSettings),
      selectedSearchId$: EMPTY,
      setSelectedSearchId: jasmine.createSpy('setSelectedSearchId') as any,
      updateSelectedMatches: jasmine.createSpy('updateSelectedMatches') as any,
      updateCounts: jasmine.createSpy('updateCounts') as any,
      isCountedUpdated$: EMPTY,
      activeDrawingSearches$: of([]),
      selectedEstimate$: EMPTY,
      updateCurrentAdderOrElevationValue(value) {},
      drawingsListFilterText$: of(''),
      setDrawingsListFilterText: jasmine.createSpy('setDrawingsListFilterText') as any,
      selectedSubJob$: EMPTY,
      swapDrawings() {},
      saveDrawingOverlay() {},
      replaceDrawingOverlay() {},
      drawingOverlays$: EMPTY,
      isDrawingsLoaded$: EMPTY,
      autoRenameDrawingEnabled$: EMPTY,
      deleteDrawingOverlay() {},
      getDrawingOverlays() {},
      isPrimaryDrawingWindowDetachable$: of(false),
    });

    canvasStateService = <any>{
      selectNextDrawing() {},
      selectPreviousDrawing() {},
    };

    scalesService = <any>{
      scales$: of([]),
      selectedScale$: of({
        id: 'scale1',
        name: "1' = 10 feet",
        screenLength: 1.0,
        scaleType: 'Engineering',
        screenUoM: {
          id: '5786b056abcf3357ba547080',
          name: 'Inches',
          abbreviation: 'In',
          isMetric: false,
        },
        drawingLength: 10.0,
        drawingUoM: {
          id: '57868145abcf3357ba547073',
          name: 'Feet',
          abbreviation: 'ft',
          isMetric: false,
        },
        order: 200,
      }),
    };

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      isMigratingCompanyStylesInProgress$: of(false),
      showRenameCurrentDrawingForm$: EMPTY,
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    activeCanvasService = MockService(ActiveCanvasService);
    spyOnAllFunctions(activeCanvasService);
    activeCanvasService.activeTool$ = new BehaviorSubject(undefined);
    activeCanvasService.reviewOnDrawingInProgress$ = of(false);
    activeCanvasService.nextTakeoff$ = EMPTY;
    activeCanvasService.takeoffEditingDisabled$ = of(false);
    activeCanvasService.multiPageRunInprogress$ = of(false);
    activeCanvasService.currentMultiPageRunInfo$ = EMPTY;

    linkedViewService = MockService(LinkedViewService);
    spyOn(linkedViewService, 'getTemporaryLinksForDrawing').and.returnValue([]);
    linkedViewService.linkingInProgress$ = of(false);

    canvasCallbackHandler = MockService(CanvasCallbackHandler);
    spyOnAllFunctions(canvasCallbackHandler);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);
    activeCanvasService.loadedDrawingId$ = new BehaviorSubject<string>(null) as Observable<string>;

    annotationsFacade = MockService(AnnotationsFacade);
    spyOnAllFunctions(annotationsFacade);
    annotationsFacade.selectedCircleAnnotations$ = of([]);
    annotationsFacade.selectedAnnotationsAdderElevation$ = EMPTY;
    annotationsFacade.annotationGroups$ = of([]);
    annotationsFacade.takeoffActive$ = EMPTY;
    annotationsFacade.currentAnnotation$ = EMPTY;
    annotationsFacade.activeCanvasCommand$ = EMPTY;
    annotationsFacade.isAnnotationScaleUpdated$ = EMPTY;
    annotationsFacade.selectedAnnotationGroup$ = EMPTY;

    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.allDrawings$ = of([
      { id: '1', name: 'drawingId', scale: { id: 'test123' }, scaleId: null, isDigitalDrawing: true } as any,
    ]);
    drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = EMPTY;

    estimatesFacade = MockService(EstimatesFacade, {
      selectedSubJob$: EMPTY,
    });

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    stylesFacade = MockService(StylesFacade, {
      jobStyles$: EMPTY,
      activePopupType$: of(PopupType.None),
      toggleCreateStyleDialog: () => {},
    });

    autoRenameFacade = MockService(AutoRenameFacade, {
      autoRenameCancelled$: EMPTY,
      autoRenameCompleted$: EMPTY,
      snapshotAreaSelected$: EMPTY,
      snapshotSelectionCancelled$: EMPTY,
    });
    spyOnAllFunctions(autoRenameFacade);

    annotationFiltersService = MockService(AnnotationFiltersService, {
      baseFilters$: NEVER,
    });
    spyOnAllFunctions(annotationFiltersService);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    annotationsService = MockService(AnnotationsService);

    savedOverlaysService = MockService(SavedOverlaysService);

    @Directive({ selector: '[mepSpinner]' })
    class MepSpinnerDirectiveStub {
      @Input() mepSpinner;
      @Input() mepSpinnerSize;
      @Input() mepSpinnerPosition;
    }

    await TestBed.configureTestingModule({
      declarations: [
        DxoPositionTestDoubleComponent,
        DxPopupTestDoubleComponent,
        DxTemplateTestDoubleDirective,
        MainGraphicalTakeoffComponent,
        MepSpinnerDirectiveStub,
        MockComponent(AdderElevationPaneComponent),
        MockComponent(AnnotationFlyoutComponent),
        MockComponent(AnnotationPropertiesComponent),
        MockComponent(AutocountRepeatSearchComponent),
        MockComponent(AutoCountSearchPopupComponent),
        MockComponent(AutoCountSearchResultComponent),
        MockComponent(AutoCountSidePanelComponent),
        MockComponent(AutomateTakeoffSidePanelComponent),
        MockComponent(CalibrateDrawingPaneComponent),
        MockComponent(CanvasAlertComponent),
        MockComponent(CanvasComponent),
        MockComponent(CompareDrawingsListComponent),
        MockComponent(CreateWorkspacePopupComponent),
        MockComponent(DebugToolsPanelComponent),
        MockComponent(DrawingCompareSidePanelComponent),
        MockComponent(DrawingTabComponent),
        MockComponent(CanvasNavigationToolbarComponent),
        MockComponent(HoverPanelComponent),
        MockComponent(MainGraphicalTakeoffToolbarComponent),
        MockComponent(MepInfographicComponent),
        MockComponent(QuantityPopupComponent),
        MockComponent(RenameDrawingComponent),
        MockComponent(ScaleChangeNotificationPopUpComponent),
        MockComponent(SliderPanelComponent),
        MockDirective(AutoSelectDirective),
        MockDirective(SpinnerDirective),
        MockComponent(AutoRenameDrawingsContainerComponent),
        MockComponent(SnackbarComponent),
        MockComponent(RenameDrawingMenuComponent),
        MockComponent(RenameDrawingComponent),
      ],
      imports: [TranslocoTestingModule, MultiWindowModule, SharedLegacyUiModule],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: AnnotationSerializer, useFactory: () => annotationSerializer },
        { provide: CanvasCommandBuilder, useValue: canvasCommandBuilder },
        { provide: ExportService, useValue: exportService },
        { provide: Store, useFactory: () => ({ select: () => EMPTY, dispatch: () => {}, pipe: () => {} }) },
        { provide: StateService, useFactory: () => stateService },
        { provide: CanvasCallbackHandler, useFactory: () => canvasCallbackHandler },
        { provide: CanvasStateService, useFactory: () => canvasStateService },
        { provide: AnnotationsFacade, useFactory: () => annotationsFacade },
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
        { provide: ScalesService, useFactory: () => scalesService },
        { provide: ActiveCanvasService, useFactory: () => activeCanvasService },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: AnnotationObjectInfo, useFactory: () => annotationObjectInfo },
        { provide: EstimatesFacade, useFactory: () => estimatesFacade },
        { provide: MepToastService, useFactory: () => toastService },
        { provide: StylesFacade, useFactory: () => stylesFacade },
        { provide: LinkedViewService, useFactory: () => linkedViewService },
        { provide: AnnotationFiltersService, useValue: annotationFiltersService },
        { provide: DrawingCanvasSnackbarService, useFactory: () => drawingCanvasSnackbarService },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: AnnotationsService, useFactory: () => annotationsService },
        { provide: SavedOverlaysService, useFactory: () => savedOverlaysService },
        { provide: SharedGraphicalTakeoffFacade, useFactory: () => sharedGraphicalTakeoffFacade },
        { provide: AutoRenameFacade, useFactory: () => autoRenameFacade },
        { provide: Router, useValue: router },
        { provide: DetachedWindowService, useValue: detachedWindowService },
      ],
    }).compileComponents();

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('resetAnnotations', () => {
    it('should reset annotations for the drawing if there is an active drawing on init', () => {
      stateService.selectedDrawing$ = of({ id: '1234', isDigitalDrawing: true } as Drawing);

      createComponent();

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('1234');
    });

    it('should reset annotations if drawing id changed', () => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({ id: 'drawingId-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-2');
    });

    it('should not reset annotations if legend changed but drawing id or scale did not change', () => {
      const scale = { id: 'scale-1' };
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1', scale } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({ id: 'drawingId-1', scale, legend: { active: true } } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });

    it('should cancel run when scale changed and a scale was previously set', () => {
      spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(false);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: { id: 'existing-scale-id' },
        scaleId: 'existing-scale-id',
      } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();
      (canvasManager.cancelRun as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({
        id: 'drawingId-1',
        scale: { id: 'test-scale-id' },
        scaleId: 'test-scale-id',
      } as Drawing);

      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    it('should not cancel run when scale changed, but no scale was previously set', () => {
      spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(false);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: null,
        scaleId: NOT_SET_SCALE_ID,
      } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      createComponent().ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();
      (canvasManager.cancelRun as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({
        id: 'drawingId-1',
        scale: { id: 'test-scale-id' },
        scaleId: 'test-scale-id',
      } as Drawing);

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });

    it('should not cancel run when drawing is changed and multi-page run is in progress', () => {
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue({} as MultiPageRunInfo);
      spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(true);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      createComponent().ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();
      (canvasManager.cancelRun as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({ id: 'drawingId-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-2');

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });
  });

  it('activeDrawing$ should be stateService.selectedDrawing$', () => {
    // must be defined for use in template
    expect(createComponent().activeDrawing$).toBe(stateService.selectedDrawing$);
  });

  it('activeDrawing$ should be activeCanvasService.takeoffEditingDisabled$', () => {
    // must be defined for use in template
    expect(createComponent().takeoffEditingDisabled$).toBe(activeCanvasService.takeoffEditingDisabled$);
  });

  it('scales$ should be scaleService.scales$', () => {
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[
      { id: 'test', scaleType: ScaleType.NoScale },
      { id: 'test-1', scaleType: 'calibrated' },
    ]);
    createComponent();
    component.isMultiPageRunInProgress$ = of(false);
    component.getScalesData();
    fixture.detectChanges();
    component.scales$.subscribe((scales) => {
      expect(scales.length).toEqual(1);
    });
  });

  it('should not filter scales$ when activeDrawing is undefined', () => {
    stateService.selectedDrawing$ = of(undefined);
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[{ id: 'test-1', scaleType: ScaleType.Calibrated }]);
    createComponent();
    component.isMultiPageRunInProgress$ = of(false);
    component.getScalesData();
    fixture.detectChanges();
    component.scales$.subscribe((scales) => {
      expect(scales.length).toEqual(1);
    });
  });

  it('should filter scales$ when multiPageRunInprogress is true', () => {
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[
      { id: 'test', scaleType: ScaleType.NoScale },
      { id: 'test-1', scaleType: 'calibrated' },
    ]);
    createComponent();
    component.isMultiPageRunInProgress$ = of(true);
    component.getScalesData();
    fixture.detectChanges();
    component.scales$.subscribe((scales) => {
      expect(scales.length).toEqual(1);
    });
  });

  it('showPointText$ should emit true if there is more than one selected circle annotation', (done) => {
    annotationsFacade.selectedCircleAnnotations$ = of([{ id: 'test' }] as CountTakeoffAnnotation[]);

    createComponent().showPointText$.subscribe((data) => {
      expect(data).toBeTrue();
      done();
    });
  });

  describe('navigationToolsDisabled$', () => {
    it('should emit true if there is no selected drawing', (done) => {
      (stateService.selectedDrawing$ as BehaviorSubject<Drawing>).next(null);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');

      createComponent().navigationToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not digital', (done) => {
      (stateService.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: false,
      } as Drawing);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');

      createComponent().navigationToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not loaded on canvas', (done) => {
      (stateService.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('not-test-drawing-id');

      createComponent().navigationToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });
  });

  describe('graphicalTakeoffToolsDisabled$', () => {
    it('should emit true if there is no selected drawing', (done) => {
      (stateService.selectedDrawing$ as BehaviorSubject<Drawing>).next(null);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');
      activeCanvasService.reviewOnDrawingInProgress$ = of(false);

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not digital', (done) => {
      (stateService.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: false,
      } as Drawing);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');
      activeCanvasService.reviewOnDrawingInProgress$ = of(false);

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not loaded on canvas', (done) => {
      (stateService.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('not-test-drawing-id');
      activeCanvasService.reviewOnDrawingInProgress$ = of(false);

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });
    it('should emit true if selected drawing is in review', (done) => {
      (stateService.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      activeCanvasService.reviewOnDrawingInProgress$ = of(false);

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });
  });

  describe('canvasSettings$', () => {
    it('should set the mode for the adder-elevation pane', () => {
      stateService.canvasSettings$ = of(<any>{
        verticalLength: 'Elevation',
        adderValue: null,
      });

      createComponent();

      expect(component.adderElevationMode).toEqual('Elevation');
    });

    it('should set adder value using the user\'s canvas settings adder value if in "Adder" mode and the estimates currentAdderOrElevationValue is null', () => {
      stateService.canvasSettings$ = of(<any>{
        verticalLength: 'Adder',
        adderValue: 15,
      });
      stateService.currentAdderOrElevationValue$ = of(null);

      createComponent();

      expect(component.canvasSettingsAdderValue).toBe(15);
      expect(component.adderOrElevationValue).toBe(15);
      expect(component.adderCanvasValue).toBe(15);
    });

    it('should set adder value using the estimates currentAdderOrElevationValue adder value if in "Adder" mode and the estimates currentAdderOrElevationValue is not null', () => {
      stateService.canvasSettings$ = of(<any>{
        verticalLength: 'Adder',
        adderValue: 15,
      });
      stateService.currentAdderOrElevationValue$ = of(47);

      createComponent();

      expect(component.canvasSettingsAdderValue).toBe(47);
      expect(component.adderOrElevationValue).toBe(47);
      expect(component.adderCanvasValue).toBe(47);
    });

    it('should set adder value to the estimates currentAdderOrElevationValue if in "Elevation" mode', () => {
      stateService.canvasSettings$ = of(<any>{
        verticalLength: 'Elevation',
        adderValue: 999,
      });
      stateService.currentAdderOrElevationValue$ = of(27.45);

      createComponent();

      expect(component.canvasSettingsAdderValue).toBe(27.45);
      expect(component.adderOrElevationValue).toBe(27.45);
      expect(component.adderCanvasValue).toBe(27.45);
    });
  });

  describe('linked view service linkingInProgress$', () => {
    it('should display the linked view next snackbar if linkingInProgress$ is true', () => {
      linkedViewService.linkingInProgress$ = of(true);

      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewNext).toHaveBeenCalledWith(true);
    });

    it('should NOT display the linked view next snackbar if linkingInProgress$ is false', () => {
      linkedViewService.linkingInProgress$ = of(false);

      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewNext).toHaveBeenCalledWith(false);
    });
  });

  describe('onCompareDrawingClicked', () => {
    it('Should call showDrawingCompareDrawingListDialog', () => {
      createComponent();
      spyOn(component, 'showDrawingCompareDrawingListDialog');

      component.onCompareDrawingClicked();

      expect(component.showDrawingCompareDrawingListDialog).toHaveBeenCalled();
    });
  });

  describe('currentOverlayChanged', () => {
    it('Should set currentDrawingOverlay to the overlay passed in ', () => {
      createComponent();
      component.currentDrawingOverlay = null;

      component.currentOverlayChanged(<any>{ id: '123' });

      expect(component.currentDrawingOverlay).toEqual(<any>{ id: '123' });
    });
  });

  describe('onLinkedViewNextBtnClicked', () => {
    it('Should resume the linked view process ', () => {
      createComponent().onLinkedViewNextBtnClicked();

      expect(canvasManager.resumeActiveTool).toHaveBeenCalled();
    });
  });

  describe('onLinkedViewCancelled', () => {
    it('Should cancel run and reset any current linked views in progress ', () => {
      spyOn(linkedViewService, 'resetTemporaryLinkedViews');

      createComponent().onLinkedViewCancelled();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(null);
      expect(linkedViewService.resetTemporaryLinkedViews).toHaveBeenCalled();
    });

    it('should hide the linked view next snackbar', () => {
      createComponent().onLinkedViewCancelled();

      expect(drawingCanvasSnackbarService.toggleLinkedViewNext).toHaveBeenCalledWith(false);
    });
  });

  describe('created with defaults', () => {
    it('should not break if allDrawings$ emits null', () => {
      stateService.allDrawings$ = of(null);

      expect(createComponent()).toBeTruthy();
    });

    it('should set the selected estimate id on ngOnInit', () => {
      stateService.selectedEstimateId$ = of('Estimate123');

      createComponent();

      expect(component.selectedEstimateId).toEqual('Estimate123');
    });

    describe('activeCanvasService.activeTool$', () => {
      it('should set the activeTool to the active canvas service activetool$', () => {
        activeCanvasService.activeTool$.next({ name: 'testTool' });

        expect(createComponent().activeCanvasToolName).toEqual('testTool');
      });

      it('should close the adder-elevation panel and disable adder mode when activeTool is not connectedLine', () => {
        createComponent();
        spyOn(component, 'toggleAdderMode');
        spyOn(component, 'toggleAdderElevationPane');

        activeCanvasService.activeTool$.next({ name: 'testTool' });

        expect(component.toggleAdderMode).toHaveBeenCalledWith(false);
        expect(component.toggleAdderElevationPane).toHaveBeenCalledWith(false);
      });

      it('should enable the commit button on the adderElevationPane if the activetool is connectedLine and in elevation mode and the adderOrElevationValue value is not null', () => {
        createComponent();
        spyOn(component.adderElevationPane, 'enableCommitButton');
        component.adderElevationMode = 'Elevation';
        component.adderOrElevationValue = 25;

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.adderElevationPane.enableCommitButton).toHaveBeenCalled();
      });

      it('should not enable the commit button on the adderElevationPane if the activetool is connectedLine and in elevation mode and the adderOrElevationValue value is null', () => {
        createComponent();
        spyOn(component.adderElevationPane, 'enableCommitButton');
        component.adderElevationMode = 'Elevation';
        component.adderOrElevationValue = null;

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.adderElevationPane.enableCommitButton).not.toHaveBeenCalled();
      });

      it('should not enable the commit button on the adderElevationPane if the activetool is connectedLine and in elevation mode and the adderOrElevationValue value is 0', () => {
        createComponent();
        spyOn(component.adderElevationPane, 'enableCommitButton');
        component.adderElevationMode = 'Elevation';
        component.adderOrElevationValue = 0;

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.adderElevationPane.enableCommitButton).not.toHaveBeenCalled();
      });

      it('should not enable the commit button on the adderElevationPane if the activetool is connectedLine and in adder mode', () => {
        createComponent();
        spyOn(component.adderElevationPane, 'enableCommitButton');
        component.adderElevationMode = 'Adder';
        component.adderOrElevationValue = 25;

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.adderElevationPane.enableCommitButton).not.toHaveBeenCalled();
      });

      it('should not close the adder-elevation panel nor disable adder mode when activeTool is connectedLine', () => {
        createComponent();
        spyOn(component, 'toggleAdderMode');
        spyOn(component, 'toggleAdderElevationPane');

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.toggleAdderMode).not.toHaveBeenCalled();
        expect(component.toggleAdderElevationPane).not.toHaveBeenCalled();
      });
    });

    describe('AutoCount', () => {
      describe('Snackbar', () => {
        it('should show ONLY the primary search snackbar when a new search is initiated', () => {
          spyOnProperty(activeCanvasService, 'isSecondarySearchAreaInProgress', 'get').and.returnValue(false);

          createComponent();
          activeCanvasService.activeTool$.next({ name: 'other-tool' });
          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });

          expect(drawingCanvasSnackbarService.toggleAutoCountDraw).toHaveBeenCalledWith(true);
          expect(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary).not.toHaveBeenCalled();
        });

        it('should hide the primary search snackbar when the search has finished', () => {
          spyOnProperty(activeCanvasService, 'isSecondarySearchAreaInProgress', 'get').and.returnValue(false);

          createComponent();
          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });
          activeCanvasService.activeTool$.next({ name: 'other-tool' });

          expect(drawingCanvasSnackbarService.toggleAutoCountDraw).toHaveBeenCalledWith(false);
        });

        it('should show ONLY the secondary search snackbar when a secondary search is initiated', () => {
          spyOnProperty(activeCanvasService, 'isSecondarySearchAreaInProgress', 'get').and.returnValue(true);

          createComponent();
          activeCanvasService.activeTool$.next({ name: 'other-tool' });
          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });

          expect(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary).toHaveBeenCalledWith(true);
          expect(drawingCanvasSnackbarService.toggleAutoCountDraw).not.toHaveBeenCalled();
        });

        it('should hide the secondary search snackbar when the search has finished', () => {
          spyOnProperty(activeCanvasService, 'isSecondarySearchAreaInProgress', 'get').and.returnValue(true);

          createComponent();
          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });
          activeCanvasService.activeTool$.next({ name: 'other-tool' });

          expect(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary).toHaveBeenCalledWith(false);
        });
      });

      describe('Search Results Panel', () => {
        it('should hide the auto count search result if the active tool is AutoCount', (done) => {
          createComponent();
          component.isAutoCountSearchResultVisibleSubject.next(true);

          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });

          component.isAutoCountSearchPatternVisible$.subscribe((value) => {
            expect(value).toEqual(false);
            done();
          });
        });

        it('should hide the AutoCountPanel if the AutoCount tool is activated again', () => {
          createComponent();
          component.isAutoCountPanelOpen = true;

          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });

          expect(component.isAutoCountPanelOpen).toEqual(false);
        });

        it('should set isAutoCountPanelOpen to false on panel cancelled', () => {
          createComponent().onAutoCountPanelCancelled();
          expect(component.isAutoCountPanelOpen).toBeFalsy();
        });
      });

      describe('activateAutoCountTool', () => {
        it('should call setActiveCommand with the Auto Count tool', () => {
          createComponent();
          const setActiveCommandSpy = spyOn(component, 'processCommand');

          component.activateAutoCountTool();

          const processCommandArgs = setActiveCommandSpy.calls.mostRecent().args[0];
          expect(processCommandArgs.id).toEqual(toolsProvider.autoCountSearch.id);
        });

        it('should set the tool source property as auto count', () => {
          createComponent();
          const setActiveCommandSpy = spyOn(component, 'processCommand');

          component.activateAutoCountTool();

          const processCommandArgs = setActiveCommandSpy.calls.mostRecent().args[0];
          expect(processCommandArgs.tool.source).toEqual(toolsProvider.autoCountSearch.id);
        });

        it('should set secondarySearchArea property on auto count tool', () => {
          createComponent();
          const setActiveCommandSpy = spyOn(component, 'processCommand');

          const secondarySearchArea: SecondarySearchArea = {
            centerX: 10,
            centerY: 12,
            searchId: 'searchId',
            width: 100,
            height: 200,
            orientation: 0,
          };

          component.activateAutoCountTool(secondarySearchArea);

          const processCommandArgs = setActiveCommandSpy.calls.mostRecent().args[0];
          expect(processCommandArgs.tool.secondarySearchArea).toEqual(secondarySearchArea);
        });

        it('should remove review annotations if review on drawing is in progress', () => {
          const searchId = '_searchId_';
          spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);
          stateService.selectedSearchId$ = of(searchId);

          createComponent();

          component.activateAutoCountTool();

          expect(canvasManager.removeReviewAnnotations as jasmine.Spy).toHaveBeenCalledWith(searchId);
        });
      });

      describe('onAutoCountSnackbarCancelled', () => {
        it('should call setActiveCommand with resetActiveTool', () => {
          createComponent();
          const setActiveCommandSpy = spyOn(component, 'processCommand');
          const expectedValue = <CanvasCommand>{
            id: 'test-command-id',
            commandArgs: {},
            executeImmediately: false,
            category: TOOL_CATEGORY.annotations,
          };
          const toolSpy = spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(expectedValue as any);

          component.onAutoCountSnackbarCancelled();

          expect(toolSpy).toHaveBeenCalledWith(COMMAND.resetActiveTool, null);
          expect(setActiveCommandSpy).toHaveBeenCalledWith(expectedValue as CanvasCommand);
        });

        it('should show AutocountPanel when no review on drawing in progress', () => {
          createComponent();
          component.isAutoCountPanelOpen = false;
          spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(false);

          component.onAutoCountSnackbarCancelled();

          expect(component.isAutoCountPanelOpen).toEqual(true);
        });

        it('should remove review annotations if review on drawing is in progress', () => {
          const searchId = '_searchId_';
          spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);

          stateService.selectedSearchId$ = of(searchId);

          createComponent().onAutoCountSnackbarCancelled();

          expect(canvasManager.removeReviewAnnotations as jasmine.Spy).toHaveBeenCalledWith(searchId);
        });

        it('should make AutoCountSearchResult dialog visible if review on drawing is in progress', (done) => {
          createComponent();
          component.isAutoCountSearchResultVisibleSubject.next(false);
          spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);

          component.onAutoCountSnackbarCancelled();

          component.isAutoCountSearchResultVisible$.subscribe((value) => {
            expect(value).toEqual(true);
            done();
          });
        });

        it('should make AutoCountSearchResult dialog visible if define secondary search area is in progress', (done) => {
          createComponent();
          component.isAutoCountSearchResultVisibleSubject.next(false);
          spyOnProperty(activeCanvasService, 'isSecondarySearchAreaInProgress', 'get').and.returnValue(true);

          component.onAutoCountSnackbarCancelled();

          component.isAutoCountSearchResultVisible$.subscribe((value) => {
            expect(value).toEqual(true);
            done();
          });
        });
      });

      describe('AutoCountSearchResult', () => {
        describe('onCloseAutoCountSearchResult', () => {
          it('should close search result dialog', (done) => {
            createComponent();
            component.isAutoCountSearchResultVisibleSubject.next(true);

            component.onCloseAutoCountSearchResult();

            component.isAutoCountSearchResultVisible$.subscribe((value) => {
              expect(value).toEqual(false);
              done();
            });
          });
        });

        describe('onShowAutoCountSearchResult', () => {
          const searchResult: SearchResult = {
            searchId: '_searchId_',
            userId: '_userId_',
            url: '_url_',
            name: '_name_',
            workspaceName: '_workspaceName_',
            isAbandoned: false,
            isDone: true,
            isRepeatable: true,
            startDate: '11/02/2021 07:20',
            confidence: 0.8,
            delta: 1,
            height: 1,
            width: 1,
            matches: [],
            rotations: [],
            styleId: '_styleId_',
            subSearches: [],
            totalCounted: 0,
          };

          it('should open search result dialog', (done) => {
            createComponent();
            component.isAutoCountSearchResultVisibleSubject.next(false);

            spyOn(component.autoCountSearchResultComponent, 'init');

            component.onShowAutoCountSearchResult({ searchId: searchResult.searchId });

            component.isAutoCountSearchResultVisible$.subscribe((value) => {
              expect(value).toEqual(true);
              done();
            });
          });

          it('should initialize search result dialog', () => {
            createComponent();
            spyOn(component.autoCountSearchResultComponent, 'init');
            component.activeDrawing.rotation = 90;

            component.onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId: 'subSearchId' });

            expect(component.autoCountSearchResultComponent.init).toHaveBeenCalledWith(
              searchResult.searchId,
              'subSearchId',
              90
            );
          });

          it('should remove review annotations if review on drawing is in progress', () => {
            const previousSearchId = '_previousSearchId_';
            stateService.selectedSearchId$ = of(previousSearchId);
            spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(true);

            createComponent();
            spyOn(component.autoCountSearchResultComponent, 'init');

            component.onShowAutoCountSearchResult(searchResult);

            expect(canvasManager.removeReviewAnnotations as jasmine.Spy).toHaveBeenCalledWith(previousSearchId);
          });

          it('should reset active tool if not review on drawing is in progress', () => {
            createComponent();
            spyOn(component.autoCountSearchResultComponent, 'init');
            spyOnProperty(activeCanvasService, 'isReviewOnDrawingInProgress', 'get').and.returnValue(false);
            const toolSpy = spyOn(canvasCommandBuilder, 'buildSimpleCommand');

            component.onShowAutoCountSearchResult(searchResult);

            expect(toolSpy).toHaveBeenCalledWith(COMMAND.resetActiveTool, null);
          });

          it('should setSelectedSearchId as subSearchId when it is defined', () => {
            const subSearchId = '_subSearchId_';

            createComponent().onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId });

            expect(stateService.setSelectedSearchId).toHaveBeenCalledWith(subSearchId);
          });
        });
      });

      describe('onCloseAutoCountSearchPattern', () => {
        it('if NOT given a parent search id, should close create popup and NOT open results popup', (done) => {
          createComponent();
          component.isAutoCountSearchPatternVisibleSubject.next(true);
          component.isAutoCountSearchResultVisibleSubject.next(false);

          component.onCloseAutoCountSearchPattern(undefined);

          component.isAutoCountSearchPatternVisible$.subscribe((createValue) => {
            expect(createValue).toEqual(false);
            component.isAutoCountSearchResultVisible$.subscribe((resultsValue) => {
              expect(stateService.setSelectedSearchId).not.toHaveBeenCalled();
              expect(resultsValue).toEqual(false);
              done();
            });
          });
        });

        it('if given a parent search id, should close create popup and open results popup', (done) => {
          createComponent();
          component.isAutoCountSearchPatternVisibleSubject.next(true);
          component.isAutoCountSearchResultVisibleSubject.next(false);

          component.onCloseAutoCountSearchPattern('parent-search-id');

          component.isAutoCountSearchPatternVisible$.subscribe((createValue) => {
            expect(createValue).toEqual(false);
            component.isAutoCountSearchResultVisible$.subscribe((resultsValue) => {
              expect(stateService.setSelectedSearchId).toHaveBeenCalledWith('parent-search-id');
              expect(resultsValue).toEqual(true);
              done();
            });
          });
        });

        it('should set isAutoCountSearchPopupShown to false', () => {
          createComponent().onCloseAutoCountSearchPattern(undefined);

          expect(component.isAutoCountSearchPopupShown).toEqual(false);
        });
      });

      describe('onEditPrimarySearch', () => {
        const matches = [
          {
            innerX: 20,
            innerY: 20,
            levelName: '',
            className: '',
            centerX: 10,
            centerY: 10,
            parentCenterX: 10,
            parentCenterY: 10,
            hasSubMatch: false,
            minX: 10,
            minY: 10,
            maxX: 10,
            maxY: 10,
            confidence: 0.8,
            orientation: 10,
            height: 10,
            width: 10,
            counted: true,
            selected: true,
            imgDataURL: '',
          },
          {
            innerX: 20,
            innerY: 20,
            levelName: '',
            className: '',
            centerX: 10,
            centerY: 10,
            parentCenterX: 10,
            parentCenterY: 10,
            hasSubMatch: false,
            minX: 10,
            minY: 10,
            maxX: 10,
            maxY: 10,
            confidence: 0.95,
            orientation: 10,
            height: 10,
            width: 10,
            counted: true,
            selected: true,
            imgDataURL: '',
          },
        ];

        const searchResult: SearchResult = {
          searchId: '_searchId_',
          userId: '_userId_',
          url: '_url_',
          name: '_name_',
          workspaceName: '_workspaceName_',
          isAbandoned: false,
          isDone: true,
          isRepeatable: true,
          startDate: '11/02/2021 07:20',
          confidence: 0.8,
          delta: 1,
          height: 1,
          width: 1,
          matches: matches,
          rotations: [],
          styleId: '_styleId_',
          subSearches: [],
          totalCounted: 0,
        };

        const groups = [
          {
            id: '1',
            annotations: [{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
          },
          {
            id: '2',
            annotations: [{ id: '12', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 }],
          },
        ] as AnnotationGroup[];

        beforeEach(() => {
          stateService.selectedDrawing$ = of({
            id: 'test-drawing-id',
            pngPath: '_imagePath_',
            rotation: 90,
          } as Drawing);
          activeCanvasService.loadedDrawingId$ = of('test-drawing-id');
          stateService.isCountedUpdated$ = of(false);
          annotationsFacade.annotationGroups$ = of(groups);
          stateService.activeDrawingSearches$ = of([searchResult]);
          stateService.selectedSearchId$ = of('_searchId_');
        });

        it('should hide autocount search result dialog', (done) => {
          createComponent();
          spyOn(component.autoCountSearchPopupComponent, 'init');
          component.isAutoCountSearchResultVisibleSubject.next(true);

          component.onEditPrimarySearch();

          component.isAutoCountSearchResultVisible$.subscribe((value) => {
            expect(value).toEqual(false);
            done();
          });
        });

        it('should show autocount search pattern dialog', (done) => {
          createComponent();
          spyOn(component.autoCountSearchPopupComponent, 'init');
          component.isAutoCountSearchPatternVisibleSubject.next(false);

          component.onEditPrimarySearch();

          component.isAutoCountSearchPatternVisible$.subscribe((value) => {
            expect(value).toEqual(true);
            done();
          });
        });

        it('should initialize autocount search pattern dialog', () => {
          createComponent();
          spyOn(component.autoCountSearchPopupComponent, 'init');

          component.onEditPrimarySearch();

          const area: PatternSearchArea = {
            patternHeight: matches[1].height,
            patternWidth: matches[1].width,
            patternX: matches[1].centerX,
            patternY: matches[1].centerY,
          };
          expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith(
            '_imagePath_',
            area,
            90,
            searchResult
          );
        });
      });

      describe('patternSearchAreaCallBack', () => {
        it('should init autocount search popup for the active drawing', () => {
          createComponent();
          component.activeDrawing = {
            pngPath: 'test-url',
            rotation: 90,
          } as Drawing;
          const area: PatternSearchArea = {
            patternHeight: 5,
            patternWidth: 6,
            patternX: 7,
            patternY: 8,
          };
          const popup: AutoCountSearchPopupComponent = fixture.debugElement.query(
            By.directive(AutoCountSearchPopupComponent)
          ).componentInstance;
          spyOn(popup, 'init');

          component.onNotifyUser({
            name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
            data: { ...area, source: toolsProvider.autoCountSearch.id },
          } as CanvasCallback);

          expect(popup.init).toHaveBeenCalledWith('test-url', jasmine.objectContaining({ ...area }), 90);
        });

        it('should display autocount search popup for the active drawing', (done) => {
          const area: PatternSearchArea = {
            patternHeight: 5,
            patternWidth: 6,
            patternX: 7,
            patternY: 8,
            source: toolsProvider.autoCountSearch.id,
          };

          createComponent().onNotifyUser({
            name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
            data: { ...area, source: toolsProvider.autoCountSearch.id },
          } as CanvasCallback);

          component.isAutoCountSearchPatternVisible$.subscribe((value) => {
            expect(value).toEqual(true);
            done();
          });
        });
      });

      describe('onReviewOnDrawing', () => {
        let resultsToDraw: ResultsToDraw;
        beforeEach(() => {
          const matches = [
            {
              innerX: 20,
              innerY: 20,
              levelName: '',
              className: '',
              centerX: 10,
              centerY: 10,
              parentCenterX: 10,
              parentCenterY: 10,
              hasSubMatch: false,
              minX: 10,
              minY: 10,
              maxX: 10,
              maxY: 10,
              confidence: 0.8,
              orientation: 10,
              height: 10,
              width: 10,
              counted: true,
              selected: true,
              imgDataURL: '',
            },
            {
              innerX: 20,
              innerY: 20,
              levelName: '',
              className: '',
              centerX: 10,
              centerY: 10,
              parentCenterX: 10,
              parentCenterY: 10,
              hasSubMatch: false,
              minX: 10,
              minY: 10,
              maxX: 10,
              maxY: 10,
              confidence: 0.95,
              orientation: 10,
              height: 10,
              width: 10,
              counted: true,
              selected: true,
              imgDataURL: '',
            },
          ];

          resultsToDraw = {
            searchId: '_searchId_',
            matches: matches,
          };
        });

        it('should hide auto count search result dialog', (done) => {
          createComponent();
          component.isAutoCountSearchResultVisibleSubject.next(true);
          component.onReviewOnDrawing(resultsToDraw);

          component.isAutoCountSearchResultVisible$.subscribe((value) => {
            expect(value).toEqual(false);
            done();
          });
        });

        it('should call drawReviewResults command', () => {
          const toolSpy = spyOn(canvasCommandBuilder, 'buildSimpleCommand');

          createComponent().onReviewOnDrawing(resultsToDraw);

          expect(toolSpy).toHaveBeenCalledWith(COMMAND.drawReviewResults, resultsToDraw);
        });

        it('should call drawSearchResults command', () => {
          const toolSpy = spyOn(canvasCommandBuilder, 'buildSimpleCommand');

          createComponent().onDrawAutoCountResults(resultsToDraw);

          expect(toolSpy).toHaveBeenCalledWith(COMMAND.drawSearchResults, resultsToDraw);
        });
      });

      describe('reviewOnDrawingInProgress$', () => {
        it('should show Autocount review snackbar when review on drawing is in progress', () => {
          createComponent();
          component.activeCanvasToolName = '_test_';
          activeCanvasService.reviewOnDrawingInProgress$ = of(true);

          component.ngOnInit();
          fixture.detectChanges();

          expect(drawingCanvasSnackbarService.toggleAutoCountReview).toHaveBeenCalledWith(true);
        });

        it('should hide AutocountPanel when review on drawing is in progress', () => {
          createComponent();
          component.isAutoCountPanelOpen = true;
          activeCanvasService.reviewOnDrawingInProgress$ = of(true);

          component.ngOnInit();
          fixture.detectChanges();

          expect(component.isAutoCountPanelOpen).toEqual(false);
        });

        it('should disable toolbar when review on drawing is in progress', () => {
          createComponent();
          component.isReviewOnDrawing = false;
          activeCanvasService.reviewOnDrawingInProgress$ = of(true);

          component.ngOnInit();
          fixture.detectChanges();

          expect(component.isReviewOnDrawing).toEqual(true);
        });

        it('should disable toolbar when isCanvasToolbarDisabled is true', () => {
          createComponent();
          component.isCanvasToolbarDisabled = true;

          fixture.detectChanges();

          expect(component.mainToolbar.disabled).toBe(true);
        });
      });

      describe('isAutoCountSearchPatternVisible$', () => {
        using
          .cases([true], [false])
          .it('should show/hide AutoCountPanel when AutoCountSearchPattern change visibility', (value) => {
            createComponent();
            component.isAutoCountPanelOpen = value;
            component.isAutoCountSearchPatternVisibleSubject.next(value);

            expect(component.isAutoCountPanelOpen).toEqual(!value);
          });
      });

      describe('isAutoCountSearchResultVisible$', () => {
        using
          .cases([true], [false])
          .it('should show/hide AutoCountPanel when AutoCountSearchResult change visibility', (value) => {
            createComponent();
            component.isAutoCountPanelOpen = value;
            component.isAutoCountSearchResultVisibleSubject.next(value);

            expect(component.isAutoCountPanelOpen).toEqual(!value);
          });
      });

      describe('onShowRepeatSearch()', () => {
        it('should display auto count repeat search dialog and reset active tool', () => {
          createComponent();
          component.isAutoCountRepeatSearchVisible = false;

          const command: CanvasCommand = { id: 'testCommand' } as CanvasCommand;
          spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(command);
          const setActiveCommandSpy = spyOn(component, 'processCommand');

          component.onShowRepeatSearch();

          expect(component.isAutoCountRepeatSearchVisible).toBeTruthy();
          expect(setActiveCommandSpy).toHaveBeenCalledWith(command);
        });

        it('should hide AutoCountPanel', () => {
          createComponent();
          component.isAutoCountPanelOpen = true;

          component.onShowRepeatSearch();

          expect(component.isAutoCountPanelOpen).toEqual(false);
        });
      });

      describe('onCloseAutoCountRepeatSearch()', () => {
        it('should hide auto count repeat search dialog', () => {
          createComponent();
          component.isAutoCountRepeatSearchVisible = true;

          component.onCloseAutoCountRepeatSearch();

          expect(component.isAutoCountRepeatSearchVisible).toBeFalsy();
        });

        it('should show AutoCountPanel', () => {
          createComponent();
          component.isAutoCountPanelOpen = false;

          component.onCloseAutoCountRepeatSearch();

          expect(component.isAutoCountPanelOpen).toEqual(true);
        });
      });

      describe('Search Pattern Popup', () => {
        it('should set isAutoCountSearchPopupShown to true when shown', () => {
          createComponent();
          const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
            .componentInstance as DxPopupComponent;

          popup.onShown.emit();

          expect(component.isAutoCountSearchPopupShown).toEqual(true);
        });
      });
    });

    it('should set the currentScale when currentDrawingScale$ emits a value on ngOnInit', () => {
      stateService.currentDrawingScale$ = of(<any>{ id: 'test-scale-1' });
      createComponent();
      expect(component.currentScale).toEqual({ id: 'test-scale-1' });
    });

    it('isMetric is true if the scales$ unit of measure is metric', () => {
      stateService.allScales$ = of([{ drawingUoM: { isMetric: true } }] as Scale[]);

      createComponent().ngOnInit();

      expect(component.isMetric).toBeTruthy();
    });

    it('isMetric is false if the scales$ unit of measure is not metric', () => {
      stateService.allScales$ = of([{ drawingUoM: { isMetric: false } }] as Scale[]);

      createComponent().ngOnInit();

      expect(component.isMetric).toBeFalsy();
    });

    it('isMetric is false if the scales$ does not have a 0th element', () => {
      spyOnAllFunctions(console);
      stateService.allScales$ = of([]);

      createComponent().ngOnInit();

      expect(component.isMetric).toBeFalsy();
    });
  });

  describe('setCanRotate', () => {
    [
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        isActiveTakeoff: false,
        activeDrawingMatrix: null,
        expectedResult: true,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        isActiveTakeoff: false,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        isActiveTakeoff: false,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        isActiveTakeoff: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        isActiveTakeoff: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        isActiveTakeoff: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        isActiveTakeoff: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        isActiveTakeoff: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },

      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        isActiveTakeoff: false,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        isActiveTakeoff: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        isActiveTakeoff: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        isActiveTakeoff: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },

      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        isActiveTakeoff: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        isActiveTakeoff: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        isActiveTakeoff: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        isActiveTakeoff: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
    ].forEach((testCase) => {
      it(`should set canRotate to ${testCase.expectedResult} if hasVisibleAnnotations is ${
        testCase.hasVisibleAnnotations
      }
          and annotationFiltersInUse is ${testCase.annotationFiltersInUse}
          and isActiveTakeoff is ${testCase.isActiveTakeoff}
          and the active Drawing ${testCase.activeDrawingMatrix ? 'has ' : 'does not have'} a transform matrix`, () => {
        createComponent();
        component.canRotate = !testCase.expectedResult;
        spyOnProperty(component, 'hasVisibleAnnotations', 'get').and.returnValue(testCase.hasVisibleAnnotations);
        component.annotationFiltersInUse = testCase.annotationFiltersInUse;
        component.isActiveTakeoff = testCase.isActiveTakeoff;
        component.activeDrawing = <any>{ transformMatrix: testCase.activeDrawingMatrix };

        component.setCanRotate();

        component.setCanRotate();

        expect(component.canRotate).toBe(testCase.expectedResult);
      });
    });
  });

  describe('isActiveTakeoff$', () => {
    it('should set isActiveTakeoff to true if takeoffActive$ emits true and call setCanRotate', fakeAsync(() => {
      annotationsFacade.takeoffActive$ = of(true);

      createComponent();
      component.isActiveTakeoff = false;
      const setCanRotateSpy = spyOn(component, 'setCanRotate');

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(true);
      expect(setCanRotateSpy).toHaveBeenCalled();
    }));

    it('should set isActiveTakeoff to false if takeoffActive$ emits false', fakeAsync(() => {
      annotationsFacade.takeoffActive$ = of(false);

      createComponent();
      component.isActiveTakeoff = true;

      fixture.detectChanges();
      flush();

      expect(component.isActiveTakeoff).toBe(false);
    }));
  });

  describe('isScaleSet', () => {
    it('should not set isScaleSet to true if activeDrawingScale$ has no data', () => {
      createComponent();

      expect(component.isScaleSet).toBe(false);
    });

    it('should not set isScaleSet to true if activeDrawingScale$ has falsy data', () => {
      stateService.activeDrawingScale$ = of(null);

      createComponent();

      expect(component.isScaleSet).toBe(false);
    });

    it('should set isScaleSet to false if scaleId equals not set', () => {
      stateService.selectedDrawing$ = of(<any>{ scaleId: NOT_SET_SCALE_ID });

      createComponent();

      expect(component.isScaleSet).toBe(false);
    });
  });

  describe('canvas toolbar', () => {
    it('should stream the active canvas command on ngOnInit', () => {
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
      annotationsFacade.activeCanvasCommand$ = of(dummyCanvasCommand);

      createComponent();
      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'streamActiveCanvasCommand');

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.streamActiveCanvasCommand).toHaveBeenCalled(); //TODO: assert what streamActiveCanvasCommand does
    });

    it('streamActiveCanvasCommand emit should set the activeCommand on the component when executeImmediately', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.activeCommand).toEqual(dummyCanvasCommand);
      expect(component.activeCommandId).toEqual(dummyCanvasCommand.id);
    }));

    it('streamActiveCanvasCommand emit should NOT set the activeCommand on the component when NOT executeImmediately', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: false };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.activeCommand).toEqual(null);
      expect(component.activeCommandId).toEqual(null);
    }));

    it('streamActiveCanvasCommand emit should call cancelMerge if the commands category is annotations', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.annotations,
      };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'cancelMerge');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelMerge).toHaveBeenCalled();
    }));

    it('streamActiveCanvasCommand emit should NOT call cancelMerge if the commands category is not annotations', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.views,
      };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'cancelMerge');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelMerge).not.toHaveBeenCalled();
    }));

    it('streamActiveCanvasCommand emit should call cancelSplit if the commands category is annotations', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.annotations,
      };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'cancelSplit');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelSplit).toHaveBeenCalled();
    }));

    it('streamActiveCanvasCommand emit should NOT call cancelSplit if the commands category is not annotations', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.views,
      };
      component.activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;
      component.activeCommandId = null;

      spyOn(component, 'cancelSplit');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelSplit).not.toHaveBeenCalled();
    }));

    it('onRotationChanged sets the current rotation', () => {
      createComponent();
      component.currentRotation = -1;
      component.activeDrawing.rotation = 3;
      component.onRotationChangedEvent(<any>{ id: 'test-command' });
      expect(component.currentRotation).toEqual(component.activeDrawing.rotation);
    });

    describe('onToolSelected', () => {
      beforeEach(() => {
        createComponent();
        spyOn(component, 'processCommand');
      });

      const simpleCommandNames: (keyof ToolsProvider)[] = ['actualSize', 'autoCount', 'fitToWindow', 'polar'];
      simpleCommandNames.forEach((simpleCommandName) =>
        it(`should set given ${simpleCommandName} command as active`, () => {
          component.onToolSelected(toolsProvider[simpleCommandName] as CanvasCommand);

          expect(component.processCommand).toHaveBeenCalledWith(toolsProvider[simpleCommandName] as CanvasCommand);
        })
      );

      describe('canvasDrawingCompare command', () => {
        it('should open the drawing compare drawing list modal if command is canvasDrawingCompare and isSaveOverlaysFeatureEnabled is false ', () => {
          spyOn(component, 'showDrawingCompareDrawingListDialog');
          component.isSaveOverlaysFeatureEnabled = false;

          component.onToolSelected(toolsProvider['drawingCompare']);

          expect(component.showDrawingCompareDrawingListDialog).toHaveBeenCalled();
        });

        it('should open the drawing compare slider panel if command is canvasDrawingCompare and isSaveOverlaysFeatureEnabled is true ', () => {
          spyOn(component, 'showDrawingCompareDrawingListDialog');
          component.isSaveOverlaysFeatureEnabled = true;
          component.isDrawingComparePanelOpen = false;

          component.onToolSelected(toolsProvider['drawingCompare']);

          expect(component.showDrawingCompareDrawingListDialog).not.toHaveBeenCalled();
          expect(component.isDrawingComparePanelOpen).toEqual(true);
        });
      });

      it('should reset the linked view process and remove any temporary linked views on the canvas if the tool selected is linkedView', () => {
        const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
        spyOn(linkedViewService, 'resetTemporaryLinkedViews').and.callFake(() => {});

        component.annotationGroups = groups;
        component.onToolSelected(toolsProvider['linkedViewAnnotation']);

        expect(linkedViewService.resetTemporaryLinkedViews).toHaveBeenCalled();
      });

      it('should not reset the linked view process and not remove any temporary linked views if the tool selected is not linkedView', () => {
        spyOn(linkedViewService, 'resetTemporaryLinkedViews').and.callFake(() => {});

        component.onToolSelected(toolsProvider['autoCount']);

        expect(annotationFiltersService.filterAnnotationGroups).not.toHaveBeenCalled();
        expect(linkedViewService.resetTemporaryLinkedViews).not.toHaveBeenCalled();
      });

      it(`should not call process command when the command has callback function`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          callback: () => {},
        };
        spyOn(dummyCanvasCommand, 'callback');

        component.onToolSelected(dummyCanvasCommand);

        expect(dummyCanvasCommand.callback).toHaveBeenCalledTimes(1);
        expect(component.processCommand).not.toHaveBeenCalled();
      });

      it(`should call openStyleSelector when the command is openStyleSelector`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.openStyleSelector,
        };
        spyOn(component.mainToolbar, 'openStyleSelector');

        component.onToolSelected(dummyCanvasCommand);

        expect(component.mainToolbar.openStyleSelector).toHaveBeenCalledTimes(1);
      });

      it(`should call openLayerSelector when the command is openLayerSelector`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.openLayerSelector,
        };
        spyOn(component.mainToolbar, 'openLayerSelector');

        component.onToolSelected(dummyCanvasCommand);

        expect(component.mainToolbar.openLayerSelector).toHaveBeenCalledTimes(1);
        expect(component.processCommand).not.toHaveBeenCalled();
      });

      it(`should call toggleRenameCurrentDrawingWindow when the command is renameCurrentDrawing`, () => {
        const renameCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.renameCurrentDrawing,
        };

        (sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm as jasmine.Spy).calls?.reset();
        component.onToolSelected(renameCanvasCommand);

        expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
      });

      it(`should cancel auto rename when the command is renameCurrentDrawing`, () => {
        const autoRenameFacade = TestBed.inject(AutoRenameFacade);
        const renameCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.renameCurrentDrawing,
        };

        component.onToolSelected(renameCanvasCommand);

        expect(autoRenameFacade.autoRenameCancelled).toHaveBeenCalled();
      });

      describe('downloadActiveDrawing', () => {
        it('should export the active drawing with filtered annotations if annotations are NOT hidden', () => {
          const canvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.downloadActiveDrawing,
          };
          component.activeDrawing = { id: 'active-drawing-id' } as Drawing;
          spyOnProperty(activeCanvasService, 'hideAnnotations', 'get').and.returnValue(false);
          component.filteredAnnotationGroups = [];

          component.onToolSelected(canvasCommand);

          expect(exportService.exportDrawingWithAnnotations).toHaveBeenCalledWith('active-drawing-id', []);
          expect(component.processCommand).not.toHaveBeenCalled();
        });

        it('should export the active drawing without any annotations if annotations are hidden', fakeAsync(() => {
          let resolvePromise;
          const promise = new Promise<void>((resolve) => {
            resolvePromise = resolve;
          });
          (exportService.exportDrawingWithAnnotations as jasmine.Spy).and.callFake(() => promise);

          const canvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.downloadActiveDrawing,
          };
          component.activeDrawing = { id: 'active-drawing-id' } as Drawing;
          spyOnProperty(activeCanvasService, 'hideAnnotations', 'get').and.returnValue(true);

          component.onToolSelected(canvasCommand);

          expect(exportService.exportDrawingWithAnnotations).toHaveBeenCalledWith('active-drawing-id', undefined);
          expect(component.processCommand).not.toHaveBeenCalled();
        }));

        it('should show toaster on error', fakeAsync(() => {
          let rejectPromise;
          const promise = new Promise<void>((_resolve, reject) => {
            rejectPromise = reject;
          });
          (exportService.exportDrawingWithAnnotations as jasmine.Spy).and.callFake(() => promise);

          const canvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.downloadActiveDrawing,
          };
          component.activeDrawing = { id: 'active-drawing-id' } as Drawing;
          spyOnProperty(activeCanvasService, 'hideAnnotations', 'get').and.returnValue(true);

          component.onToolSelected(canvasCommand);
          expect(toastService.error).not.toHaveBeenCalled();

          rejectPromise('😢');
          tick();

          expect(toastService.error).toHaveBeenCalledWith('en.drawings.drawingExportError');
        }));
      });

      it(`should call getMeasurementReportData when the command is measurementSummary`, () => {
        const estimate: Estimate = <any>{
          id: 'estId1',
          name: 'Floor 1 estimate',
        };

        stateService.selectedEstimate$ = of(estimate);
        stateService.selectedEstimateId$ = of(estimate.id);
        stateService.allDrawings$ = of(<any>[
          { name: 'drawing 1', id: 'drId1', scale: { drawingUoM: { name: 'Meter' } } },
          { name: 'drawing 2', id: 'drId2', scale: { drawingUoM: { name: 'Feet' } } },
        ]);
        stateService.allLayers$ = of(<any>[
          { id: 'layerId1', nodeName: 'Layer1' },
          { id: 'layerId2', nodeName: 'Layer2' },
        ]);

        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.measurementSummary,
        };

        const expectedMeasurementReportRequestObject: MeasurementReportRequest = {
          estimateId: 'estId1',
          drawings: {
            ['drId1']: { name: 'drawing 1', unitOfMeasure: 'Meter' },
            ['drId2']: { name: 'drawing 2', unitOfMeasure: 'Feet' },
          },
          layers: { ['layerId1']: 'Layer1', ['layerId2']: 'Layer2' },
        };

        component.ngOnInit();
        fixture.detectChanges();

        component.onToolSelected(dummyCanvasCommand);

        expect(component.annotationsFacade.getMeasurementReportData).toHaveBeenCalled();
        expect(component.annotationsFacade.getMeasurementReportData).toHaveBeenCalledTimes(1);
        expect(component.annotationsFacade.getMeasurementReportData).toHaveBeenCalledWith(
          expectedMeasurementReportRequestObject,
          estimate.name
        );
        expect(component.processCommand).not.toHaveBeenCalled();
      });

      it('should set the selected estimate on ngOnInit', () => {
        const estimate: Estimate = <any>{
          id: 'id',
          name: 'estimateName',
        };

        stateService.selectedEstimate$ = of(estimate);
        component.selectedEstimateName = null;
        component.ngOnInit();
        fixture.detectChanges();
        expect(component.selectedEstimateName).toEqual('estimateName');
      });

      describe('toggleAddersAndElevations command', () => {
        it(`should call toggleAdderElevationPane`, () => {
          const dummyCanvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.toggleAddersAndElevations,
          };
          spyOn(component, 'toggleAdderElevationPane');

          component.activeCanvasToolName = 'connectedLine';
          component.isAddersAndElevationsEnabled = true;
          component.isIsometric = false;
          component.onToolSelected(dummyCanvasCommand);

          expect(component.toggleAdderElevationPane).toHaveBeenCalledTimes(1);
          expect(component.processCommand).not.toHaveBeenCalled();
        });

        it(`should toggle the adder-elevation pane visibility`, () => {
          const dummyCanvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.toggleAddersAndElevations,
          };
          const showPaneSpy = spyOn(component, 'toggleAdderElevationPane');

          component.activeCanvasToolName = 'connectedLine';
          component.isAddersAndElevationsEnabled = true;
          component.isIsometric = false;
          component.showAdderElevationPane = false;
          component.onToolSelected(dummyCanvasCommand);

          expect(showPaneSpy).toHaveBeenCalledWith(true);
        });

        it(`should toggle the adder mode if Adder Mode`, () => {
          const dummyCanvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.toggleAddersAndElevations,
          };
          const adderModeSpy = spyOn(component, 'toggleAdderMode');

          component.activeCanvasToolName = 'connectedLine';
          component.isAddersAndElevationsEnabled = true;
          component.isIsometric = false;
          component.adderElevationMode = 'Adder';
          component.isInAdderMode = false;

          component.onToolSelected(dummyCanvasCommand);

          expect(adderModeSpy).toHaveBeenCalledWith(true);
        });

        it(`should set adder mode to false if in Elevation Mode`, () => {
          const dummyCanvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.toggleAddersAndElevations,
          };
          const adderModeSpy = spyOn(component, 'toggleAdderMode');

          component.activeCanvasToolName = 'connectedLine';
          component.isAddersAndElevationsEnabled = true;
          component.isIsometric = false;
          component.adderElevationMode = 'Elevation';

          component.onToolSelected(dummyCanvasCommand);

          expect(adderModeSpy).toHaveBeenCalledWith(false);
        });
      });
    });

    describe('processCommand', () => {
      let canvasComponent: CanvasComponent;
      beforeEach(() => {
        createComponent();
        canvasComponent = fixture.debugElement.query(By.directive(CanvasComponent)).componentInstance;
        spyOnAllFunctions(canvasComponent);
      });

      it('should process the command using canvas component', () => {
        const command = <any>{ id: '1234', executeImmediately: true };
        component.processCommand(command);
        expect(canvasComponent.processCommand).toHaveBeenCalledWith(command);
      });

      it('should do nothing if command is null', () => {
        component.processCommand(null);
        expect(canvasComponent.processCommand).not.toHaveBeenCalled();
      });
    });

    describe('cancelSplit', () => {
      it('should call cancelSplit operation when you choose a differerent annotation tool', () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'test-command-id',
          commandArgs: {},
          executeImmediately: false,
          category: TOOL_CATEGORY.annotations,
        };

        createComponent();
        spyOn(component, 'cancelSplit');
        component.onToolSelected(dummyCanvasCommand);

        expect(component.cancelSplit).toHaveBeenCalled();
      });
    });

    describe('cancelMerge', () => {
      it('should call cancelMerge operation when you choose a differerent annotation tool', () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'test-command-id',
          commandArgs: {},
          executeImmediately: false,
          category: TOOL_CATEGORY.annotations,
        };

        createComponent();
        spyOn(component, 'cancelMerge');
        component.onToolSelected(dummyCanvasCommand);

        expect(component.cancelMerge).toHaveBeenCalled();
      });
    });

    it('should call cancelMerge when the activeDrawingScale emits', () => {
      stateService.activeDrawingScale$ = of(undefined);

      createComponent();
      spyOn(component, 'cancelMerge');

      component.streamActiveScale();

      expect(component.cancelMerge).toHaveBeenCalled();
    });

    it('should call cancelSplit when the activeDrawingScale emits', () => {
      stateService.activeDrawingScale$ = of(undefined);

      createComponent();
      spyOn(component, 'cancelSplit');

      component.streamActiveScale();

      expect(component.cancelSplit).toHaveBeenCalled();
    });

    describe('onScaleChanged', () => {
      it('should set scale on drawing', () => {
        createComponent();
        component.activeDrawing = <any>{ id: 'drawing1' };
        (stateService.setScaleOnDrawing as jasmine.Spy).calls.reset();

        component.onScaleChanged(<any>{ id: 'test-scale' });

        expect(stateService.setScaleOnDrawing).toHaveBeenCalled();
      });
    });

    it('should emit scaleChanged when isAnnotationScaleUpdated$ emits a value on ngOnInit', () => {
      createComponent();
      const scaleChangedSpy = spyOn(component.scaleChanged, 'emit');
      component.scaleMultiplier = 2;

      annotationsFacade.isAnnotationScaleUpdated$ = of(true);
      component.ngOnInit();
      fixture.detectChanges();

      expect(scaleChangedSpy).toHaveBeenCalled();
    });

    describe('showDrawingCompareDrawingListDialog() with TruEst_LC_SaveOverlays off', () => {
      it('should update the list of drawings with correct values for hasAnnotations', () => {
        createComponent();
        component.selectedEstimateId = 'est1';
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(false);
        spyOn(drawingsFacade, 'getDrawingsWithAnnotations');

        component.showDrawingCompareDrawingListDialog();

        expect(drawingsFacade.getDrawingsWithAnnotations).toHaveBeenCalledWith('est1');
      });

      it('should open the popup and set the list of drawings for drawing compare after fetching drawings with annotations and close the drawing compare slider panel if open', () => {
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(true);
        drawingsFacade.allDrawings$ = <any>of([
          { id: 'a1', isDigitalDrawing: true },
          { id: 'b2', isDigitalDrawing: true },
          { id: 'c3', isDigitalDrawing: true },
        ]);
        createComponent();
        component.selectedEstimateId = 'est1';
        component.activeDrawing.id = 'a1';
        component.isDrawingCompareListDialogVisible = false;
        component.isDrawingComparePanelOpen = true;
        component.drawingCompareList = [];

        component.showDrawingCompareDrawingListDialog();
        fixture.detectChanges();

        expect(component.isDrawingCompareListDialogVisible).toBe(true);
        expect(component.isDrawingComparePanelOpen).toBe(false);
        expect(component.drawingCompareList.length).toBe(2);
        expect(component.drawingCompareList.find((d) => d.id === 'a1')).toBeFalsy();
        expect(component.isDrawingComparePanelOpen).toBe(false);
      });

      it('should set the list of drawings for drawing compare to [] if allDrawings is falsy', () => {
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(true);
        drawingsFacade.allDrawings$ = of(null);
        createComponent();
        component.selectedEstimateId = 'est1';
        component.drawingCompareList = <any>[{ id: 'a1', isDigitalDrawing: true }];

        component.showDrawingCompareDrawingListDialog();
        fixture.detectChanges();

        expect(component.drawingCompareList.length).toBe(0);
      });

      it('should NOT open the popup nor set the list of drawings for drawing compare if fetching drawings with annotations fails', () => {
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(false);
        drawingsFacade.allDrawings$ = <any>of([
          { id: 'a1', isDigitalDrawing: true },
          { id: 'b2', isDigitalDrawing: true },
          { id: 'c3', isDigitalDrawing: true },
        ]);
        createComponent();
        component.selectedEstimateId = 'est1';
        component.activeDrawing.id = 'a1';
        component.isDrawingCompareListDialogVisible = false;
        component.isDrawingComparePanelOpen = false;
        component.drawingCompareList = [];

        component.showDrawingCompareDrawingListDialog();
        fixture.detectChanges();

        expect(component.isDrawingCompareListDialogVisible).toBe(false);
        expect(component.isDrawingComparePanelOpen).toBe(false);
        expect(component.drawingCompareList.length).toBe(0);
      });
    });

    it('should enable the "Compare" button', () => {
      const expected = <any>{ id: 'id1', name: 'ABC', order: 1, isDigitalDrawing: true };
      createComponent().onDrawingSelectedToCompare(expected);
      expect(component.revisedDrawingForCompare).toEqual(expected);
    });

    it('should close the drawing list modal and cancel the selection on clicking on cancel button ', () => {
      createComponent().cancelDrawingCompareDialog();

      expect(component.isDrawingCompareListDialogVisible).toBeFalsy();
      expect(component.revisedDrawingForCompare).toBeFalsy();
      expect(canvasManager.setDrawingCompareMode).toHaveBeenCalledWith(false);
    });

    it('should start comparison of drawings', fakeAsync(() => {
      createComponent();
      spyOn(component, 'compareDrawings');
      component.drawingCompareList = <any>[{ id: '1', name: 'dummy' }];
      component.revisedDrawingForCompare = <any>{ id: '2', name: 'revised' };
      component.isDrawingCompareListDialogVisible = true;
      fixture.detectChanges();
      const button = fixture.debugElement.query(By.css('#compareDrawingButton'));
      button.triggerEventHandler('click', null);
      tick();
      expect(component.compareDrawings).toHaveBeenCalled();
    }));
  });

  describe('Calibration', () => {
    let canvasElement: HTMLElement;
    beforeEach(() => {
      createComponent();
      canvasElement = document.createElement('canvas');
      spyOn(canvasElement.classList, 'add');
      spyOn(canvasElement.classList, 'remove');
      spyOn(document, 'getElementsByClassName').and.callFake(((classNames) => {
        return classNames === 'upper-canvas' ? [canvasElement] : null;
      }) as any);
    });

    describe('startCalibration()', () => {
      it('should set isCalibratePaneVisible to true', () => {
        component.isCalibratePaneVisible = false;
        component.startCalibration();
        expect(component.isCalibratePaneVisible).toBeTruthy();
      });

      it('should add css class to canvas element', () => {
        component.startCalibration();
        expect(canvasElement.classList.add).toHaveBeenCalledWith('canvas-calibrate');
      });

      it('should set pane title for drawing calibration if a workspace calibration is not pending', () => {
        component.pendingWorkspaceCalibration = null;

        component.startCalibration();
        fixture.detectChanges();

        const paneElement = fixture.debugElement.query(By.directive(CalibrateDrawingPaneComponent));
        expect(paneElement.componentInstance.titleText).toEqual('en.sharedAnnotations.drawings.calibrate.title');
      });

      it('should set pane title for workspace calibration if pending', () => {
        component.pendingWorkspaceCalibration = {} as SaveWorkspaceCallbackData;

        component.startCalibration();
        fixture.detectChanges();

        const paneElement = fixture.debugElement.query(By.directive(CalibrateDrawingPaneComponent));
        expect(paneElement.componentInstance.titleText).toEqual(
          'en.sharedAnnotations.drawings.calibrate.titleWorkspace'
        );
      });
    });

    describe('onCalibrateComplete()', () => {
      it('should do nothing if calculatedScale is not set', () => {
        component.calculatedScale = null;
        component.isCalibratePaneVisible = true;

        component.onCalibrateComplete();

        expect(component.isCalibratePaneVisible).toBeTruthy();
      });

      describe('if calculated scale is set', () => {
        beforeEach(() => {
          component.isCalibratePaneVisible = true;

          component.activeDrawing = {
            id: 'activeDrawingId',
            scaleId: 'originalScaleId',
          } as Drawing;

          component.calculatedScale = {
            drawingUoM: { isMetric: true },
            screenLength: 3.56,
            drawingLength: 12.34,
          };

          spyOn(component, 'calculateScaleMultiplierRatio');
          spyOn(component, 'updateAnnotationsForScaleChange');
        });

        describe('applyCalculatedScaleToPendingWorkspace()', () => {
          beforeEach(() => {
            component.pendingWorkspaceCalibration = {
              workspace: { id: 'workspace-id' },
              saveCallback: jasmine.createSpy('saveCallback'),
              cancelCallback: jasmine.createSpy('cancelCallback'),
            };

            spyOn(Guid, 'create').and.returnValue({ toString: () => 'new-guid' } as any);
          });

          it('should set a metric detail scale and save', (done) => {
            component.calculatedScale.drawingUoM.isMetric = true;

            (component.pendingWorkspaceCalibration.saveCallback as jasmine.Spy).and.callFake(() => {
              expect(component.pendingWorkspaceCalibration.workspace.detailScale).toEqual({
                drawingId: 'activeDrawingId',
                drawingLength: 12.34,
                drawingUoM: { isMetric: true },
                id: 'new-guid',
                name: '3.56cm = 12.34m',
                screenLength: 3.56,
              });
              done();
            });

            component.onCalibrateComplete();

            expect(component.pendingWorkspaceCalibration).toBeFalsy();
          });

          it('should set an imperial detail scale and save', (done) => {
            component.calculatedScale.drawingUoM.isMetric = false;

            (component.pendingWorkspaceCalibration.saveCallback as jasmine.Spy).and.callFake(() => {
              expect(component.pendingWorkspaceCalibration.workspace.detailScale).toEqual({
                drawingId: 'activeDrawingId',
                drawingLength: 12.34,
                drawingUoM: { isMetric: false },
                id: 'new-guid',
                name: `1" = 12.34'`,
                screenLength: 3.56,
              });
              done();
            });

            component.onCalibrateComplete();

            expect(component.pendingWorkspaceCalibration).toBeFalsy();
          });
        });

        describe('applyCalculatedScaleToActiveDrawing()', () => {
          beforeEach(() => {
            component.pendingWorkspaceCalibration = null;
          });

          it('should call saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with metric scale', () => {
            component.calculatedScale.drawingUoM.isMetric = true;

            component.onCalibrateComplete();

            expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              jasmine.objectContaining({
                name: '3.56cm = 12.34m',
              })
            );
            expect(component.calculateScaleMultiplierRatio).toHaveBeenCalledBefore(stateService.setScaleOnDrawing);
            expect(stateService.setScaleOnDrawing).toHaveBeenCalled();
            expect(component.updateAnnotationsForScaleChange).toHaveBeenCalled();
          });

          it('should saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with imperial scale', () => {
            component.calculatedScale.drawingUoM.isMetric = false;

            component.onCalibrateComplete();

            expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              jasmine.objectContaining({
                name: '1" = 12.34\'',
              })
            );
            expect(component.calculateScaleMultiplierRatio).toHaveBeenCalledBefore(stateService.setScaleOnDrawing);
            expect(stateService.setScaleOnDrawing).toHaveBeenCalled();
            expect(component.updateAnnotationsForScaleChange).toHaveBeenCalled();
          });
        });

        describe('disableCalibrateScaleMode()', () => {
          it('should remove css class from canvas element', () => {
            component.onCalibrateComplete();
            expect(canvasElement.classList.remove).toHaveBeenCalledWith('canvas-calibrate');
          });

          it('should set isCalibratePaneVisible to false', () => {
            component.onCalibrateComplete();
            expect(component.isCalibratePaneVisible).toBeFalsy();
          });

          it('should reset calculatedScale', () => {
            component.onCalibrateComplete();
            expect(component.calculatedScale).toBeFalsy();
          });
        });
      });
    });

    describe('onCalibrateInputChanged()', () => {
      it('should call setActiveCommand with knownValue', () => {
        const commandSpy = spyOn(component, 'processCommand');
        component.onCalibrateInputChanged(123);
        expect(commandSpy).toHaveBeenCalled();
      });
    });

    describe('onCalibrateCancel', () => {
      beforeEach(() => {
        component.activeDrawing = {
          id: 'activeDrawingId',
          scaleId: 'originalScaleId',
        } as Drawing;
        component.calculatedScale = {
          id: 'newScaleId',
          drawingId: 'drawingId',
          drawingUoM: {
            isMetric: true,
          },
          screenLength: 10,
          drawingLength: 1,
        };
        component.isCalibratePaneVisible = true;
        spyOn(component.mainToolbar, 'openScaleSelector');
      });

      describe('if workspace is pending calibration', () => {
        beforeEach(() => {
          component.pendingWorkspaceCalibration = {
            workspace: { id: 'workspace-id' },
            saveCallback: jasmine.createSpy('saveCallback'),
            cancelCallback: jasmine.createSpy('cancelCallback'),
          };
        });

        it('should cancel the workspace', (done) => {
          (component.pendingWorkspaceCalibration.cancelCallback as jasmine.Spy).and.callFake(() => {
            done();
          });

          component.onCalibrateCancel();

          expect(component.pendingWorkspaceCalibration).toBeFalsy();
        });

        it('should NOT reopen the scales dropdown', fakeAsync(() => {
          component.onCalibrateCancel();
          flush();

          expect(component.mainToolbar.openScaleSelector).not.toHaveBeenCalled();
        }));
      });

      it('if calibrating the active drawing, should reopen the scales dropdown', fakeAsync(() => {
        component.onCalibrateCancel();
        flush();

        expect(component.mainToolbar.openScaleSelector).toHaveBeenCalled();
      }));

      describe('disableCalibrateScaleMode()', () => {
        it('should remove css class from canvas element', () => {
          component.onCalibrateCancel();
          expect(canvasElement.classList.remove).toHaveBeenCalledWith('canvas-calibrate');
        });

        it('should set isCalibratePaneVisible to false', () => {
          component.onCalibrateCancel();
          expect(component.isCalibratePaneVisible).toBeFalsy();
        });

        it('should reset calculatedScale', () => {
          component.onCalibrateCancel();
          expect(component.calculatedScale).toBeFalsy();
        });
      });
    });
  });

  describe('onNotifyUser()', () => {
    describe('presentCalibratedScaleCallBack', () => {
      it('should set calculatedScale', () => {
        const calculatedScale = 'calculatedScale';
        const event = {
          name: CANVAS_CALLBACK_NAME.presentCalibratedScaleCallBack,
          data: { calculatedScale },
        } as CanvasCallback;

        createComponent().onNotifyUser(event);

        expect(component.calculatedScale).toEqual(calculatedScale);
      });

      it('should focus calibrate pane input after 5ms', fakeAsync(() => {
        const element = { focus: jasmine.createSpy('focus') };
        spyOn(document, 'getElementById').and.callFake(((elementId) => {
          if (elementId === 'paneInput') {
            return element;
          }
          return null;
        }) as any);

        createComponent().onNotifyUser({
          name: CANVAS_CALLBACK_NAME.presentCalibratedScaleCallBack,
          data: {},
        } as CanvasCallback);
        expect(element.focus).not.toHaveBeenCalled();

        tick(5);
        expect(element.focus).toHaveBeenCalled();
      }));
    });

    describe('getCurrentRunCallBack', () => {
      it('should update the count and call updateCurrentAnnotationGroup with all raw shape data but remove any properties that are undefined', () => {
        createComponent();
        component.selectedItemId = '123456';

        const dummyRawShapes: Annotation[] = [
          <Annotation>{ id: '123', type: 'circle' },
          <Annotation>{ id: '456', type: 'circle' },
        ];
        const partialGroup = {
          annotations: [...dummyRawShapes],
          customDescription: undefined,
          description: undefined,
          detailScaleMultiplier: undefined,
          multiPageId: null,
          subJobId: undefined,
          totalIsoLength: 0,
          workspaceId: undefined,
        };

        (annotationSerializer.groupObjects as jasmine.Spy).and.returnValue(partialGroup);

        const dummyEvent = {
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          data: { currentRun: [...dummyRawShapes] },
        } as CanvasCallback;

        component.activeCommand = <CanvasCommand>{
          commandArgs: {},
        };

        component.onNotifyUser(dummyEvent);
        fixture.detectChanges();

        expect(annotationSerializer.groupObjects).toHaveBeenCalledWith(<any>dummyRawShapes, '123456');
        expect(annotationsFacade.updateCurrentAnnotationGroup).toHaveBeenCalledWith({
          annotations: dummyRawShapes,
          multiPageId: null,
          totalIsoLength: 0,
        });
      });

      it('should NOT update the count or call updateCurrentAnnotationGroup when the activeCommand is null', () => {
        const dummyRawShapes: Annotation[] = [<Annotation>{ type: 'circle' }, <Annotation>{ type: 'circle' }];

        const dummyEvent = {
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          data: { currentRun: [...dummyRawShapes] },
        } as CanvasCallback;

        createComponent();
        component.activeCommand = null;
        fixture.detectChanges();
        component.onNotifyUser(dummyEvent);
        fixture.detectChanges();

        expect(annotationSerializer.groupObjects).not.toHaveBeenCalled();
        expect(annotationsFacade.updateCurrentAnnotationGroup).not.toHaveBeenCalled();
      });
    });

    describe('endRunCallBack', () => {
      it('should emit canvas callback and call toggleAdderMode(false)', () => {
        createComponent();
        spyOn(component.canvasCallback, 'emit');
        spyOn(component, 'toggleAdderMode');
        const event = {
          name: CANVAS_CALLBACK_NAME.endRunCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        } as CanvasCallback;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });
    });

    describe('continueRunCallBack', () => {
      it('should emit canvas callback', () => {
        createComponent();
        spyOn(component.canvasCallback, 'emit');
        const event = {
          name: CANVAS_CALLBACK_NAME.continueRunCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        } as CanvasCallback;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });

      it('should activate multiPageRun by invoking activateMultiPageRun()', () => {
        createComponent();
        component.isMultiPageRunInProgress$ = of(false);
        const event = {
          name: CANVAS_CALLBACK_NAME.continueRunCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        } as CanvasCallback;
        const activateMultiPageRunSpy = spyOn(component, 'activateMultiPageRun');

        component.onNotifyUser(event);
        fixture.detectChanges();
        expect(activateMultiPageRunSpy).toHaveBeenCalled();
      });
    });

    describe('runContinuedSuccessfullyCallBack', () => {
      it('should emit canvas callback', () => {
        createComponent();
        spyOn(component.canvasCallback, 'emit');
        const event = {
          name: CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        } as CanvasCallback;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });

      it('should clear multi page run info', () => {
        createComponent().onNotifyUser({
          name: CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        } as CanvasCallback);

        expect(activeCanvasService.clearMultiPageRunInfo).toHaveBeenCalled();
      });
    });

    describe('cancelRunCallBack', () => {
      it('should emit canvas callback and call toggleAdderMode(false)', () => {
        createComponent();
        spyOn(component.canvasCallback, 'emit');
        spyOn(component, 'toggleAdderMode');
        const event = { name: CANVAS_CALLBACK_NAME.cancelRunCallBack, data: {} } as CanvasCallback;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });
    });

    describe('other callbacks', () => {
      [CANVAS_CALLBACK_NAME.deleteAnnotationCallBack, CANVAS_CALLBACK_NAME.deletePreventedCallBack].forEach(
        (callbackName) => {
          it(`should use canvasCallbackHandler if callback name is ${callbackName}`, () => {
            const event = { name: callbackName, data: { foo: 'bar' } } as CanvasCallback;

            createComponent().onNotifyUser(event);

            expect(canvasCallbackHandler.handleNotifyCallback).toHaveBeenCalledWith(event, jasmine.any(Object));
            const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
              .args[1] as NotifyHandlerOptions;
            expect(options).toBeDefined();
          });
        }
      );

      describe('cannotDeleteMultiDrawingLinkCallback', () => {
        it('should show warning toast', () => {
          createComponent().onNotifyUser({} as CanvasCallback);
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          options.cannotDeleteMultiDrawingLinkCallback();

          expect(toastService.warning).toHaveBeenCalledWith('en.sharedAnnotations.multiPageRun.toast.deleteWarning');
        });
      });

      describe('deleteLinkedAnnotationGroupCallback', () => {
        it('should set takeoffIdToDelete to the takeoffId of the object passed in and set isDeleteTakeoffDialogVisible to true', () => {
          createComponent();
          spyOn(stateService, 'canDeleteLinkedAnnotations').and.returnValue(true as any);
          component.takeoffIdToDelete = null;
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({} as CanvasCallback);
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123456', groupId: 'test-groupId' });

          expect(component.takeoffIdToDelete).toBe('123456');
          expect(component.isDeleteTakeoffDialogVisible).toBe(true);
        });

        it('should show warning toast when linked annotations cannot be deleted ', () => {
          createComponent();
          spyOn(stateService, 'canDeleteLinkedAnnotations').and.returnValue(false as any);
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({} as CanvasCallback);
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123456', groupId: 'test-groupId' });

          expect(component.isDeleteTakeoffDialogVisible).toBe(false);
          expect(toastService.warning).toHaveBeenCalledWith('en.cannotDeleteTakeoffToast');
        });

        it('should set takeoffIdsToDelete with all takeoffId from annotation group of the object passed in and set isDeleteTakeoffDialogVisible to true', () => {
          const groups = <any>[{ id: '676', annotations: [{ takeoffId: '123' }, { takeoffId: '456' }] }];
          spyOn(stateService, 'canDeleteLinkedAnnotations').and.returnValue(true as any);

          createComponent();
          component.annotationGroups = groups;
          component.takeoffIdToDelete = null;
          component.takeoffIdsToDelete = [];
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({} as CanvasCallback);
          const options = (canvasCallbackHandler.handleNotifyCallback as jasmine.Spy).calls.mostRecent()
            .args[1] as NotifyHandlerOptions;
          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123', groupId: '676' });

          expect(component.takeoffIdToDelete).toBe('123');
          expect(component.takeoffIdsToDelete).toEqual(['123', '456']);
          expect(component.isDeleteTakeoffDialogVisible).toBe(true);
        });
      });
    });

    describe('objectsSelectedCallBack', () => {
      it('should set the selectedAnnotationGroup to the target objects groupId if exists', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: {
            targetObject: {
              groupId: 'id-123',
              id: 'id_5678',
              group: { _objects: [{ id: '1245' }, { id: 'id_5678' }] },
            },
            takeoffId: '123456',
            group: [
              {
                groupId: '12345',
              },
            ],
          },
        } as CanvasCallback;
        createComponent().onNotifyUser(event);

        expect(annotationsFacade.setSelectedAnnotations).toHaveBeenCalledWith('id-123', ['1245', 'id_5678']);
      });

      it('should set the selectedAnnotationGroup to the group objects first annotations groupId if targetObject is falsy and group has an annotation ', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: {
            targetObject: {},
            takeoffId: '123456',
            group: [
              {
                groupId: 'group1',
              },
              {
                groupId: 'group2',
              },
            ],
          },
        } as CanvasCallback;
        createComponent().onNotifyUser(event);

        expect(annotationsFacade.setSelectedAnnotations).toHaveBeenCalledWith('group1', []);
      });

      it('should set the selectedAnnotationGroup to empty if the group has no objects and target object is falsy', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: {
            targetObject: {},
            takeoffId: '123456',
            group: [],
          },
        } as CanvasCallback;

        createComponent().onNotifyUser(event);

        expect(annotationsFacade.setSelectedAnnotations).toHaveBeenCalledWith('', []);
      });

      it('should set the selectedAnnotationGroup to empty if data is null', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: { targetObject: {} },
        } as CanvasCallback;

        createComponent().onNotifyUser(event);

        expect(annotationsFacade.setSelectedAnnotations).toHaveBeenCalledWith('', []);
      });

      it('should call setSelectedAnnotationIds on the annotations facade with selected ids', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data: { targetObject: { group: { _objects: [{ id: '1' }] } } },
        } as CanvasCallback;
        createComponent().onNotifyUser(event);
        expect(annotationsFacade.setSelectedAnnotations).toHaveBeenCalledWith('', ['1']);
      });
    });

    describe('selectionClearedCallBack', () => {
      it('should clear selected annotations', () => {
        const event = {
          name: CANVAS_CALLBACK_NAME.selectionClearedCallBack,
          data: { takeoffId: '123456' },
        } as CanvasCallback;

        createComponent().onNotifyUser(event);

        expect(annotationsFacade.clearSelectedAnnotations).toHaveBeenCalled();
      });
    });

    it('should set multiple objects on onNotifyUser ', () => {
      const event = {
        name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
        data: {
          targetObject: { _objects: [{ groupId: '124', takeoffId: '123456', id: 'foo42' }] },
          takeoffId: '123456',
        },
      } as CanvasCallback;
      createComponent().onNotifyUser(event);
      fixture.detectChanges();
      expect(event.data.targetObject._objects.length).toEqual(1);
    });

    describe('addersOrElevationsModeCallback', () => {
      it(`should toggle the adder-elevation pane visibility`, () => {
        const event = { name: CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback, data: null } as CanvasCallback;
        createComponent();
        const showPaneSpy = spyOn(component, 'toggleAdderElevationPane');
        component.activeCanvasToolName = 'connectedLine';
        component.isAddersAndElevationsEnabled = true;
        component.showAdderElevationPane = false;

        component.onNotifyUser(event);

        expect(showPaneSpy).toHaveBeenCalledWith(true);
      });

      it('should toggle the adder mode if Adder Mode', () => {
        createComponent();
        const adderModeSpy = spyOn(component, 'toggleAdderMode');
        component.activeCanvasToolName = 'connectedLine';
        component.isAddersAndElevationsEnabled = true;
        component.adderElevationMode = 'Adder';
        component.isInAdderMode = false;

        const event = { name: CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback, data: null } as CanvasCallback;
        component.onNotifyUser(event);

        expect(adderModeSpy).toHaveBeenCalledWith(true);
      });

      it('should set adder mode to false if in Elevation Mode', () => {
        createComponent();
        const adderModeSpy = spyOn(component, 'toggleAdderMode');
        component.activeCanvasToolName = 'connectedLine';
        component.isAddersAndElevationsEnabled = true;
        component.adderElevationMode = 'Elevation';

        const event = { name: CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback, data: null } as CanvasCallback;
        component.onNotifyUser(event);

        expect(adderModeSpy).toHaveBeenCalledWith(false);
      });
    });

    describe('activateMergeModeCallback', () => {
      it('should call onMergeModeActivated', () => {
        createComponent();
        const activateSpy = spyOn(component, 'onMergeModeActivated');

        const event = { name: CANVAS_CALLBACK_NAME.activateMergeModeCallback } as CanvasCallback;
        component.onNotifyUser(event);

        expect(activateSpy).toHaveBeenCalled();
      });
    });

    describe('activateSplitModeCallback', () => {
      it('should call onSplitModeActivated', () => {
        createComponent();
        const activateSpy = spyOn(component, 'onSplitModeActivated');

        const event = { name: CANVAS_CALLBACK_NAME.activateSplitModeCallback } as CanvasCallback;
        component.onNotifyUser(event);

        expect(activateSpy).toHaveBeenCalled();
      });
    });

    describe('linkedViewPointPlaced Callback', () => {
      it(`should convert the annotations in the linkData to an annotation group and create a transform matrix from the absolutePanX,
        absolutePanY and zoomValue in the viewport and call linkAdded on the linkedViewService`, () => {
        const annotationGroup = {
          id: 'group_123',
          drawingId: 'draw_123',
        } as AnnotationGroup;
        spyOn(linkedViewService, 'linkAdded');
        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        createComponent();
        component.annotationGroups = [];
        component.activeDrawing = <any>{ id: 'draw_123' };
        const event = {
          name: CANVAS_CALLBACK_NAME.linkedViewPointPlaced,
          data: {
            linkData: [{ id: 123456, groupId: 'group_123', groupType: 'linkedView' }],
            viewport: { zoomValue: 123, absolutePanX: 456, absolutePanY: 789 },
          },
        } as CanvasCallback;

        component.onNotifyUser(event);

        expect(linkedViewService.linkAdded).toHaveBeenCalledWith(
          jasmine.objectContaining({ drawingId: 'draw_123', id: 'group_123' }),
          { a: 123, b: 0, c: 0, d: 123, tx: 456, ty: 789 }
        );
      });
    });

    describe('toggleAutoCountResults', () => {
      it('should toggle isAutoCountPanelOpen on toggleAutoCountResults', () => {
        const event = { name: CANVAS_CALLBACK_NAME.toggleAutoCountResultsCallback } as CanvasCallback;
        createComponent();
        component.isAutoCountPanelOpen = false;

        component.onNotifyUser(event);
        expect(component.isAutoCountPanelOpen).toBeTruthy();

        component.onNotifyUser(event);
        expect(component.isAutoCountPanelOpen).toBeFalsy();
      });
    });

    describe('toggleAutomateTakeoffPanel', () => {
      it('should toggle isAutomateTakeoffPanelOpen on toggleAutomateTakeoffPanel', () => {
        const event = { name: CANVAS_CALLBACK_NAME.toggleAutomateTakeoffPanelCallback } as CanvasCallback;
        createComponent();
        component.isAutomateTakeoffPanelOpen = false;

        component.onNotifyUser(event);
        expect(component.isAutomateTakeoffPanelOpen).toBeTruthy();

        component.onNotifyUser(event);
        expect(component.isAutomateTakeoffPanelOpen).toBeFalsy();
      });
    });

    describe('toggleDebugTools', () => {
      it('should toggle isDebugToolsPanelOpen on toggleDebugTools', fakeAsync(() => {
        createComponent();
        component.isDebugToolsPanelOpen = false;

        const event = { name: CANVAS_CALLBACK_NAME.toggleDebugToolsCallback } as CanvasCallback;
        component.onNotifyUser(event);
        flush();

        expect(component.isDebugToolsPanelOpen).toBeTruthy();
      }));
    });

    describe('filterAnnotationByTakeoffIds Callback', () => {
      it('should set filterTakeoffIds in DrawingFiltersService and filter annotations', () => {
        const filterTakeoffIds = ['takeoffId1', 'takeoffId2'];
        const event = {
          name: CANVAS_CALLBACK_NAME.filterAnnotationByTakeoffIds,
          type: CANVAS_CALLBACK_TYPE.notify,
          data: { filterTakeoffIds },
        };

        createComponent().onNotifyUser(event);

        expect(annotationFiltersService.setOrClearFilterTakeoffIds).toHaveBeenCalledWith(filterTakeoffIds);
      });
    });

    describe('drawingLoadedCallback', () => {
      it('should activate connected line tool if multi page run is in progress and drawing is different and scale is set and groupType is connectedLine', () => {
        createComponent();
        component.activeDrawing = <Drawing>{ id: 'drawing-id-2', scale: { id: '1222' }, scaleId: '1222' };

        spyOn(component, 'processCommand');
        spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<MultiPageRunInfo>{
          revisionId: 'drawing-id-1',
          groupType: AnnotationGroupType.lengthTakeoff,
        });
        spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        } as CanvasCallback);

        expect(component.processCommand).toHaveBeenCalledWith(toolsProvider.lengthTakeoffAnnotation);
      });

      it('should activate point group tool if multi page run is in progress and drawing is different and scale is set and groupType is pointGroup', () => {
        createComponent();
        component.activeDrawing = <Drawing>{ id: 'drawing-id-2', scale: { id: '1222' }, scaleId: '1222' };

        spyOn(component, 'processCommand');
        spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<MultiPageRunInfo>{
          revisionId: 'drawing-id-1',
          groupType: AnnotationGroupType.manualCountTakeoff,
        });
        spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        } as CanvasCallback);

        expect(component.processCommand).toHaveBeenCalledWith(toolsProvider.manualCountTakeoffAnnotation);
      });

      it('should not dispatch connectedLine tool for multi page run if drawing scale is not set', () => {
        createComponent();
        component.activeDrawing = <Drawing>{ id: 'drawing-id' };

        spyOn(component, 'processCommand');
        spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<MultiPageRunInfo>{
          revisionId: 'drawing-id',
          groupType: AnnotationGroupType.lengthTakeoff,
        });
        spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        } as CanvasCallback);

        expect(component.processCommand).not.toHaveBeenCalled();
      });

      it('should not dispatch connectedLine tool for multi page run if multi page run info is not set', () => {
        createComponent();
        component.activeDrawing = <Drawing>{ id: 'drawing-id-2', scale: { id: '1222' }, scaleId: '1222' };

        spyOn(component, 'processCommand');
        spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(null);
        spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        } as CanvasCallback);

        expect(component.processCommand).not.toHaveBeenCalled();
      });
    });
  });

  describe('handleKeyUp', () => {
    [
      { keyCode: 'test', activeTool: 'connectedLine', addersEnabled: true },
      { keyCode: 'Space', activeTool: 'test', addersEnabled: true },
      { keyCode: 'Space', activeTool: 'connectedLine', addersEnabled: false },
    ].forEach(({ keyCode, activeTool, addersEnabled }) => {
      it(`should do nothing when key is ${keyCode}, activeTool is ${activeTool}, and addersEnabled is ${addersEnabled}`, () => {
        createComponent();
        const adderModeSpy = spyOn(component, 'toggleAdderMode');
        const showPaneSpy = spyOn(component, 'toggleAdderElevationPane');
        component.activeCanvasToolName = activeTool;
        component.isAddersAndElevationsEnabled = addersEnabled;

        window.dispatchEvent(new KeyboardEvent('keyup', { code: keyCode, cancelable: true }));

        expect(adderModeSpy).not.toHaveBeenCalled();
        expect(showPaneSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('toggleAdderMode', () => {
    it('should set isInAdderMode to the input value', () => {
      createComponent();
      component.isInAdderMode = false;

      component.toggleAdderMode(true);
      expect(component.isInAdderMode).toEqual(true);

      component.toggleAdderMode(true);
      expect(component.isInAdderMode).toEqual(true);

      component.toggleAdderMode(false);
      expect(component.isInAdderMode).toEqual(false);
    });
  });

  describe('toggleAdderElevationPane', () => {
    it('should set showAdderElevationPane to the input value', () => {
      createComponent();
      component.showAdderElevationPane = false;

      component.toggleAdderElevationPane(true);
      expect(component.showAdderElevationPane).toEqual(true);

      component.toggleAdderElevationPane(false);
      expect(component.showAdderElevationPane).toEqual(false);
    });
  });

  describe('setElevation', () => {
    it('should call setActiveCommand with specified parameters', () => {
      const expectedValue = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.annotations,
      };

      const elevation = 10;
      const toolSpy = spyOn(canvasCommandBuilder, 'buildSimpleCommand').and.returnValue(expectedValue as CanvasCommand);
      createComponent();
      const processCommandSpy = spyOn(component, 'processCommand');

      component.setElevation(elevation);

      expect(toolSpy).toHaveBeenCalledWith(COMMAND.setElevation, elevation);
      expect(processCommandSpy).toHaveBeenCalledWith(expectedValue as CanvasCommand);
    });
  });

  describe('onDataChanged()', () => {
    beforeEach(() => {
      createComponent();
      spyOn(component.canvasCallback, 'emit');
      spyOn(component.canvasLineItemAnnotationsUpdated, 'emit');
    });

    it('should call canvasCallbackHandler.handleDataCallback', () => {
      const data = {
        objects: [],
        groupCount: { countedLength: 456.25 },
        options: { runEnded: false, isNew: false },
      };
      const fakeEvent = {
        action: 'save',
        data,
      };

      component.activeDrawing = { id: 'drawingId' } as Drawing;
      component.onDataChanged(fakeEvent);

      expect(canvasCallbackHandler.handleDataCallback).toHaveBeenCalledWith(
        fakeEvent,
        jasmine.any(Object),
        'drawingId'
      );
      const options = (canvasCallbackHandler.handleDataCallback as jasmine.Spy).calls.mostRecent()
        .args[1] as NotifyHandlerOptions;
      expect(options).toBeDefined();
    });

    describe('dataHandlerOptions.saveNewIsometricCallback', () => {
      it(`should call toggleQuantityPopup and set isIsoQuantityHandled to false`, () => {
        const takeoffId = null;
        const mockObject = { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
        const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
        const data = { objects: mockCanvasObjects, options: { runEnded: false, isNew: true } };
        const fakeEvent = {
          action: 'save',
          data,
        };

        component.isIsoQuantityHandled = true;
        const spyToggleQuantityPopup = spyOn<any>(component, 'toggleQuantityPopup').and.callThrough();
        component.isIsometric = true;
        component.annotationGroups = <any>[{ id: '1' }];

        component.onDataChanged(fakeEvent);
        const options = (canvasCallbackHandler.handleDataCallback as jasmine.Spy).calls.mostRecent()
          .args[1] as DataHandlerOptions;
        options.saveNewIsometricCallback(data);

        expect(spyToggleQuantityPopup).toHaveBeenCalledWith(true);
        expect(component.isIsoQuantityHandled).toBeFalsy();
      });
    });

    it(`should emit CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack`, () => {
      const takeoffId = 'takeOff';
      const mockObject = { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId } as Annotation;
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
      const data = { objects: mockCanvasObjects, options: { runEnded: false, isNew: true } };
      const fakeEvent = {
        action: 'saveGroup',
        data,
      };

      const annotationGroupSaveObject = {
        annotationGroup: {
          id: 'a2',
          drawingId: 'c3',
          estimateId: 'b2',
          estimateLineItemId: undefined,
          annotations: mockCanvasObjects,
          multiPageId: undefined,
          subJobId: undefined,
          totalIsoLength: null,
        },
        crudOperation: 'save',
        actionType: 'split',
      } as AnnotationGroupSaveObject;

      component.onDataChanged(fakeEvent);
      const options = (canvasCallbackHandler.handleDataCallback as jasmine.Spy).calls.mostRecent()
        .args[1] as DataHandlerOptions;
      options.saveAnnotationGroupsCallBack([annotationGroupSaveObject]);

      const event = {
        name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack,
        data: [annotationGroupSaveObject],
      };

      expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
    });

    it('should emit updateLinkedAnnotationsCallback', () => {
      const takeoffId = 'test-takeoff-id';
      const objects = [
        { id: '1', takeoffId },
        { id: '2', takeoffId },
        { id: '3', takeoffId },
      ] as Annotation[];

      const fakeEvent = {
        action: 'save',
        data: {
          objects,
          groupCount: { countedCount: 123.45, countedLength: 456.25 },
          options: { runEnded: true, isNew: false },
        },
      };

      const annotationGroup = {
        id: 'a2',
        drawingId: 'c3',
        estimateId: 'b2',
        estimateLineItemId: undefined,
        annotations: objects,
        multiPageId: undefined,
        subJobId: undefined,
        totalIsoLength: null,
      } as AnnotationGroup;

      component.onDataChanged(fakeEvent);
      const options = (canvasCallbackHandler.handleDataCallback as jasmine.Spy).calls.mostRecent()
        .args[1] as DataHandlerOptions;
      options.updateLinkedAnnotationsCallback({
        annotationGroup,
        countedCount: 123.45,
        countedLength: 456.25,
        takeoffIdsToDelete: [],
      });

      expect(component.canvasLineItemAnnotationsUpdated.emit).toHaveBeenCalledWith({
        annotationGroup,
        countedCount: 123.45,
        countedLength: 456.25,
      });
    });

    it('should emit updateLinkedAnnotationsCallback with idsToDelete', () => {
      const takeoffId = 'test-takeoff-id';
      const objects = [
        { id: '1', takeoffId },
        { id: '2', takeoffId },
        { id: '3', takeoffId },
      ] as Annotation[];

      const fakeEvent = {
        action: 'save',
        data: {
          objects,
          groupCount: { countedCount: 123.45, countedLength: 456.25 },
          options: { runEnded: true, isNew: false },
        },
      };

      const annotationGroup = {
        id: 'a2',
        drawingId: 'c3',
        estimateId: 'b2',
        estimateLineItemId: undefined,
        annotations: objects,
        multiPageId: undefined,
        subJobId: undefined,
        totalIsoLength: null,
      } as AnnotationGroup;

      component.onDataChanged(fakeEvent);
      const options = (canvasCallbackHandler.handleDataCallback as jasmine.Spy).calls.mostRecent()
        .args[1] as DataHandlerOptions;
      options.updateLinkedAnnotationsCallback({
        annotationGroup,
        countedCount: 123.45,
        countedLength: 456.25,
        takeoffIdsToDelete: ['id1', 'id2'],
      });

      expect(component.canvasLineItemAnnotationsUpdated.emit).toHaveBeenCalledWith({
        annotationGroup,
        countedCount: 123.45,
        countedLength: 456.25,
        idsToDelete: ['id1', 'id2'],
      });
    });

    it('should emit CANVAS_CALLBACK_NAME.endRunCallBack', () => {
      const takeoffId = 'test-takeoff-id';
      const objects = [
        { id: '1', takeoffId },
        { id: '2', takeoffId },
        { id: '3', takeoffId },
      ] as Annotation[];

      const fakeEvent = {
        action: 'save',
        data: {
          objects,
          groupCount: { countedCount: 123.45, countedLength: 456.25 },
          options: { runEnded: true, isNew: true },
        },
      };

      const annotationGroup = {
        id: 'a2',
        drawingId: 'c3',
        estimateId: 'b2',
        estimateLineItemId: undefined,
        annotations: objects,
        multiPageId: undefined,
        subJobId: undefined,
        totalIsoLength: null,
      } as AnnotationGroup;

      component.onDataChanged(fakeEvent);
      const options = (canvasCallbackHandler.handleDataCallback as jasmine.Spy).calls.mostRecent()
        .args[1] as DataHandlerOptions;
      options.endRunCallBack(annotationGroup);

      const event = {
        name: CANVAS_CALLBACK_NAME.endRunCallBack,
        data: annotationGroup,
      };

      expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
    });
  });

  describe('onCanvasInputRequiredEvent()', () => {
    describe('on "createWorkspaceCallback"', () => {
      it('should display create workspace popup', () => {
        createComponent();
        const popup: CreateWorkspacePopupComponent = fixture.debugElement.query(
          By.directive(CreateWorkspacePopupComponent)
        ).componentInstance;

        spyOn(popup, 'display');
        component.onCanvasInputRequiredEvent({
          name: CANVAS_CALLBACK_NAME.createWorkspaceCallback,
          type: CANVAS_CALLBACK_TYPE.input,
          data: { workspace: { id: 'workspaceId' } },
        });

        expect(popup.display).toHaveBeenCalledWith({ workspace: { id: 'workspaceId' } } as SaveWorkspaceCallbackData);
      });
    });

    describe('on "calibrateWorkspaceCallback"', () => {
      it('should start workspace calibration', () => {
        createComponent();
        spyOn(component, 'startCalibration');

        const data = { workspace: { id: 'workspaceId' } } as SaveWorkspaceCallbackData;
        component.onCanvasInputRequiredEvent({
          name: CANVAS_CALLBACK_NAME.calibrateWorkspaceCallback,
          type: CANVAS_CALLBACK_TYPE.input,
          data,
        });

        expect(component.pendingWorkspaceCalibration).toBe(data);
        expect(component.startCalibration).toHaveBeenCalled();
      });
    });
  });

  describe('knownLength', () => {
    it('if scales are available, uom should follow first scale', () => {
      stateService.allScales$ = of([
        {
          drawingUoM: { isMetric: true, abbreviation: 'm', name: 'Test Metric UoM', id: 'test-metric-uom' },
        } as Scale,
      ]);

      createComponent();

      expect(component.knownLength.uom).toEqual({
        isMetric: true,
        abbreviation: 'm',
        name: 'Test Metric UoM',
        id: 'test-metric-uom',
      });
    });

    it('if scales are not available, uom should use default value', () => {
      spyOnAllFunctions(console);
      stateService.allScales$ = of([]);

      createComponent();

      expect(component.knownLength.uom).toEqual(defaultKnownLength.uom);
    });
  });

  describe('load job styles in ngOnInit', () => {
    it('should load job styles when they are not loaded', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of([]);
      const loadJobStylesSpy = spyOn(stylesFacade, 'loadJobStyles');
      const estimate: Estimate = <any>{
        id: 'id',
        name: 'estimateName',
        industry: DiscriminatorIndustry.Electrical,
      };
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimate$ = of(estimate);

      createComponent();

      expect(loadJobStylesSpy).toHaveBeenCalledWith(estimate.id, estimate.industry);
    });

    it('should not load job styles when they are already loaded', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of(<any>[{ id: '1', jobId: 'job-id', name: 'style-name' }]);
      const loadJobStylesSpy = spyOn(stylesFacade, 'loadJobStyles');

      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = of('estimate-id');

      createComponent();

      expect(loadJobStylesSpy).not.toHaveBeenCalled();
    });
  });

  describe('styleLevel setup in ngOnInit', () => {
    it('should set style level as job', () => {
      createComponent();

      expect(component.styleLevel).toEqual(StyleLevel.Job);
    });
  });

  describe('allLayers$ subscribe in ngOnInit', () => {
    it('should set value for layers', () => {
      const layers = new Object() as LayerNode[];
      stateService.allLayers$ = of(layers);

      createComponent();

      expect(component.layers).toBe(layers);
    });

    it('should not set value for layers when unsubscribe to observable', () => {
      createComponent();
      const layers = [{}, {}] as LayerNode[];
      const allLayersSubject = new Subject<LayerNode[]>();
      stateService.allLayers$ = allLayersSubject.asObservable();

      component.ngOnInit(); // TODO: test without re-initializing
      component.ngOnDestroy();

      allLayersSubject.next(layers);

      expect(component.layers.length).toBe(0);
    });

    it('should call updateAnnotationFilterCategories', () => {
      createComponent();
      const annotationGroups = [
        { id: '1', user: { id: 'a1', name: 'Test' }, annotations: [{ layerId: 'a1', hidden: false }] },
      ] as AnnotationGroup[];
      component.annotationGroups = annotationGroups;

      component.drawingChanged = false;
      const layers = new Object() as LayerNode[];
      stateService.allLayers$ = of(layers);

      component.ngOnInit(); // TODO: test without re-initializing

      expect(annotationFiltersService.updateAnnotationFilterCategories).toHaveBeenCalledWith(
        annotationGroups,
        layers,
        false
      );
    });

    it('should not call updateAnnotationFilterCategories when unsubscribe to layers collection', () => {
      const updateAnnotationFilterCategories = annotationFiltersService.updateAnnotationFilterCategories as jasmine.Spy;
      updateAnnotationFilterCategories.calls.reset();

      const layers = [] as LayerNode[];
      const allLayersSubject = new Subject<LayerNode[]>();
      stateService.allLayers$ = allLayersSubject.asObservable();

      createComponent();

      component.unsubscribe.next(); // TODO: test destroy instead
      allLayersSubject.next(layers);

      expect(annotationFiltersService.updateAnnotationFilterCategories).not.toHaveBeenCalled();
    });
  });

  describe('baseFilters$ subscribe in ngOnInit', () => {
    it('should call to filter annotations and set active annotations based on the filtered annotation groups and cancel and merges in progress and set if the rotate tools are enabled', () => {
      const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId: 'abc123' };
      const mockObject2 = { ...mockObject, id: 'foo43' };
      const mockCanvasObjects = [mockObject, mockObject2];

      const mockAnnotationGroups = [
        { id: '1', annotations: [mockObject], user: { id: 'a1', name: 'asdf' } },
        { id: '2', annotations: [mockObject2], user: { id: 'b2', name: 'qwerty' } },
      ] as AnnotationGroup[];

      createComponent();
      component.annotationGroups = mockAnnotationGroups;
      annotationSerializer.ungroup = jasmine.createSpy('ungroup').and.returnValues([mockObject], [mockObject2]);
      const filterSpy = (annotationFiltersService.filterAnnotationGroups as jasmine.Spy).and.returnValue(
        mockAnnotationGroups
      );
      const checkSpy = spyOn(component, 'checkFiltersInUse').and.returnValue(false);
      const canRotateSpy = spyOn(component, 'setCanRotate').and.returnValue();
      spyOn(component, 'cancelMerge');
      spyOn(component, 'cancelSplit');
      component.drawingChanged = true;

      const annotationFilterState = new AnnotationFilterState();
      annotationFiltersService.baseFilters$ = of(annotationFilterState);
      component.ngOnInit(); // TODO: test without re-initializing

      expect(filterSpy).toHaveBeenCalledWith(mockAnnotationGroups, []);
      expect(checkSpy).toHaveBeenCalled();
      expect(component.activeAnnotations).toEqual({ objects: mockCanvasObjects });
      expect(component.drawingChanged).toBe(false);
      expect(component.annotationFiltersInUse).toBe(false);
      expect(component.cancelMerge).toHaveBeenCalled();
      expect(component.cancelSplit).toHaveBeenCalled();
      expect(canRotateSpy).toHaveBeenCalled();
    });

    it('should set activeAnnotations with data from drawingAnnotations$ on annotationFilterChange', () => {
      const group = [{ id: 'gid0' }, { id: 'gid1' }] as AnnotationGroup[];
      (annotationFiltersService.filterAnnotationGroups as jasmine.Spy).and.returnValue(group);

      let i = 0;
      (annotationSerializer.ungroup as jasmine.Spy).and.callFake((group) => {
        // pretend that any given group has 2 annotations to deserialize
        return [
          { groupId: group.id, id: `${i++}` },
          { groupId: group.id, id: `${i++}` },
        ];
      });

      const annotationFilterState = new AnnotationFilterState();
      annotationFiltersService.baseFilters$ = of(annotationFilterState);
      createComponent();

      expect(component.activeAnnotations).toEqual({
        objects: [
          { groupId: 'gid0', id: '0' },
          { groupId: 'gid0', id: '1' },
          { groupId: 'gid1', id: '2' },
          { groupId: 'gid1', id: '3' },
        ] as UngroupedAnnotation[],
      });
    });
  });

  describe('translocoService.events$ subscribe in ngOnInit', () => {
    it('should call updateAnnotationFilterCategories', () => {
      const updateAnnotationFilterCategories = annotationFiltersService.updateAnnotationFilterCategories as jasmine.Spy;
      updateAnnotationFilterCategories.calls.reset();

      const annotationGroups = [
        { id: '1', user: { id: 'a1', name: 'Test' }, annotations: [{ layerId: 'a1', hidden: false }] },
      ] as AnnotationGroup[];
      createComponent();
      component.annotationGroups = annotationGroups;

      const translocoServiceStub = TestBed.inject(TranslocoService);
      translocoServiceStub.events$ = of(<TranslocoEvents>{
        type: 'translationLoadSuccess',
        payload: { scope: 'sharedAnnotations' },
      });

      component.ngOnInit(); // TODO: test without re-initializing

      expect(annotationFiltersService.updateAnnotationFilterCategories).toHaveBeenCalledWith(
        annotationGroups,
        [],
        true
      );
    });
  });

  describe('annotationGroups$ subscribe in ngOnInit', () => {
    it('should set value for annotationGroups and filter by drawing id', () => {
      stateService.selectedDrawing$ = of({ id: '123' } as Drawing);
      const groups = [
        { id: 'gid0', drawingId: '123' },
        { id: 'gid1', drawingId: '123' },
        { id: 'gid2', drawingId: '567' },
      ] as AnnotationGroup[];
      annotationsFacade.annotationGroups$ = of(groups);
      estimatesFacade.selectedSubJob$ = of(undefined);

      const expectedGroups = [
        { id: 'gid0', drawingId: '123' },
        { id: 'gid1', drawingId: '123' },
      ] as AnnotationGroup[];

      createComponent();

      expect(component.annotationGroups).toEqual(expectedGroups);
    });

    it('should hideAllSnackbars', () => {
      stateService.selectedDrawing$ = of({ id: '123' } as Drawing);
      const groups = [
        { id: 'gid0', drawingId: '123' },
        { id: 'gid1', drawingId: '123' },
        { id: 'gid2', drawingId: '567' },
      ] as AnnotationGroup[];
      annotationsFacade.annotationGroups$ = of(groups);
      estimatesFacade.selectedSubJob$ = of(undefined);

      createComponent();

      expect(drawingCanvasSnackbarService.hideAllSnackbars).toHaveBeenCalled();
    });

    it(`should update the annotation filter categories `, () => {
      stateService.selectedDrawing$ = of({ id: '123' } as Drawing);
      const groups = [
        { id: 'gid0', drawingId: '123' },
        { id: 'gid1', drawingId: '123' },
        { id: 'gid2', drawingId: '567' },
      ] as AnnotationGroup[];
      annotationsFacade.annotationGroups$ = of(groups);
      estimatesFacade.selectedSubJob$ = of(undefined);

      createComponent();

      const expectedGroups = [
        { id: 'gid0', drawingId: '123' },
        { id: 'gid1', drawingId: '123' },
      ] as AnnotationGroup[];

      expect(annotationFiltersService.updateAnnotationFilterCategories).toHaveBeenCalledWith(expectedGroups, [], true);
    });

    it('should filter annotation groups based on selected sub job Id and active drawing id and updateAnnotationFilterCategories with filtered groups', () => {
      stateService.selectedDrawing$ = of({ id: '123' } as Drawing);
      estimatesFacade.selectedSubJob$ = of({ id: '1', name: 'subJob 1' });

      const groups = [
        { id: 'gid0', subJobId: '1', drawingId: '123' },
        { id: 'gid1', drawingId: "'mockDrawingId1" },
      ] as AnnotationGroup[];
      annotationsFacade.annotationGroups$ = of(groups);

      const expectedGroups = [{ id: 'gid0', subJobId: '1', drawingId: '123' }] as AnnotationGroup[];

      createComponent();

      expect(component.annotationGroups).toEqual(expectedGroups);
      expect(annotationFiltersService.updateAnnotationFilterCategories).toHaveBeenCalledWith(expectedGroups, [], true);
    });
  });

  describe('delete button clicked', () => {
    it('should call deleteTakeoff with the estimateLineItemId when delete is clicked', fakeAsync(() => {
      createComponent();
      component.takeoffIdToDelete = '123456';
      component.isDeleteTakeoffDialogVisible = true;
      fixture.detectChanges();
      const buttonElement = fixture.debugElement.query(By.css('#buttonDeleteAnnotations'));

      spyOn(component.canvasAnnotationsDeleted, 'emit');

      buttonElement.triggerEventHandler('click', null);
      flush();

      expect(component.canvasAnnotationsDeleted.emit).toHaveBeenCalled();
    }));
  });

  describe('hideDeleteTakeoffDialog', () => {
    it('should set isDeleteTakeoffDialogVisible to false', () => {
      createComponent();
      component.isDeleteTakeoffDialogVisible = true;
      component.hideDeleteTakeoffDialog();
      expect(component.isDeleteTakeoffDialogVisible).toBe(false);
    });

    it('should reset the takeoff id to delete', () => {
      createComponent();
      component.takeoffIdToDelete = 'test-takeoff-id';
      component.hideDeleteTakeoffDialog();
      expect(component.takeoffIdToDelete).toBeFalsy();
    });
  });

  describe('deleteTakeoff()', () => {
    it('should emit canvasAnnotationsDeleted with takeoff id to delete and annotationGroupIdToDelete', () => {
      const expectedAnnotationGroupIdToDelete = 'annotationGroup_id1';
      const expectedTakeoffIdToDelete = '123';
      createComponent();
      component.takeoffIdToDelete = expectedTakeoffIdToDelete;
      component.annotationGroupIdToDelete = expectedAnnotationGroupIdToDelete;
      const canvasAnnotationsDeletedSpy = spyOn(component.canvasAnnotationsDeleted, 'emit');

      component.deleteTakeoff();

      expect(canvasAnnotationsDeletedSpy).toHaveBeenCalledWith({
        itemId: expectedTakeoffIdToDelete,
        itemDescription: null,
        annotationGroupIdToDelete: expectedAnnotationGroupIdToDelete,
      });
    });

    it('should reset the takeoff id to delete, takeoff ids to delete and annotationGroupIdToDelete', () => {
      createComponent();
      component.takeoffIdToDelete = '123';
      component.takeoffIdsToDelete = ['123', '456'];

      component.deleteTakeoff();
      expect(component.takeoffIdToDelete).toBeFalsy();
      expect(component.takeoffIdsToDelete).toEqual([]);
      expect(component.annotationGroupIdToDelete).toBeNull();
    });

    it('should emit canvasAnnotationsDeleted with itemId and takeoffIdsToDelete to delete', () => {
      createComponent();
      component.takeoffIdToDelete = '123';
      component.takeoffIdsToDelete = ['123', '456'];
      spyOn(component.canvasAnnotationsDeleted, 'emit');

      component.deleteTakeoff();
      fixture.detectChanges();

      expect(component.canvasAnnotationsDeleted.emit).toHaveBeenCalledWith({
        itemId: '123',
        itemDescription: null,
        takeoffIdsToDelete: ['123', '456'],
        annotationGroupIdToDelete: null,
      });
    });
  });

  describe('onFilterSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set the panelTitle='Filters', showViewsPanel=false, showFiltersPanel=true, showDrawingsPanel=false`, () => {
      createComponent();
      component.showViewsPanel = true;
      component.showDrawingsPanel = true;
      component.showFiltersPanel = false;
      component.isFilterAndViewsPanelOpen = true;
      component.filterAndViewsPanelTitleText = '';

      component.onFilterSelected(true);

      expect(component.isFilterAndViewsPanelOpen).toBe(true);
      expect(component.showViewsPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.showFiltersPanel).toBe(true);
      expect(component.filterAndViewsPanelTitleText).toBe('en.sharedAnnotations.filters.annotationFilters');
    });
  });

  describe('onViewsSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set panelTitle='Views', showFiltersPanel=false, showViewsPanel=true, showDrawingsPanel=false`, () => {
      createComponent();
      component.showViewsPanel = false;
      component.showFiltersPanel = true;
      component.showDrawingsPanel = true;
      component.isFilterAndViewsPanelOpen = false;
      component.filterAndViewsPanelTitleText = '';

      component.onViewsSelected(true);

      expect(component.isFilterAndViewsPanelOpen).toBe(true);
      expect(component.showViewsPanel).toBe(true);
      expect(component.showFiltersPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.filterAndViewsPanelTitleText).toBe('en.sharedAnnotations.views.views');
    });
  });

  describe('onDrawingsSelected', () => {
    it(`should set isFilterAndViewsPanelOpen to the value of the event arg
    and set panelTitle='Drawings', showFiltersPanel=false, showViewsPanel=false, showDrawingsPanel=true`, () => {
      createComponent();
      component.showViewsPanel = true;
      component.showFiltersPanel = true;
      component.showDrawingsPanel = false;
      component.isFilterAndViewsPanelOpen = false;
      component.filterAndViewsPanelTitleText = '';

      component.onDrawingsSelected(true);

      expect(component.isFilterAndViewsPanelOpen).toBe(true);
      expect(component.showViewsPanel).toBe(false);
      expect(component.showFiltersPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(true);
      expect(component.filterAndViewsPanelTitleText).toBe('en.sharedAnnotations.drawingsPanel.drawings');
    });
  });

  describe('onFilterAndViewsPanelClose', () => {
    it(`should call closeFilterAndViewsPanel when close is pressed on the slider panel`, () => {
      createComponent();
      spyOn(component, 'closeFilterAndViewsPanel');

      component.onFilterAndViewsPanelClose();

      expect(component.closeFilterAndViewsPanel).toHaveBeenCalled();
    });
  });

  describe('closeFilterAndViewsPanel', () => {
    it(`should set isFilterAndViewsPanelOpen to false and
    deselect both the view and filters icon on the drawing toolbar`, () => {
      createComponent();
      const deselectSpy = spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.isFilterAndViewsPanelOpen = true;

      component.closeFilterAndViewsPanel();

      expect(deselectSpy).toHaveBeenCalled();
      expect(component.isFilterAndViewsPanelOpen).toBe(false);
    });
  });

  describe('slider open', () => {
    it('should include the class filter-panel-open if isSliderOpened is true', () => {
      createComponent();
      component.isFilterAndViewsPanelOpen = true;

      fixture.detectChanges();

      const sidePanel = fixture.debugElement.query(By.css('#sidePanelToolbar'));

      expect(sidePanel.classes['filter-panel-open']).toEqual(true);
    });

    it('should not include the class filter-panel-open if isSliderOpened is false', () => {
      createComponent();
      component.isFilterAndViewsPanelOpen = false;

      fixture.detectChanges();

      const sidePanel = fixture.debugElement.query(By.css('#sidePanelToolbar'));

      expect(sidePanel.classes['filter-panel-open']).toBeUndefined();
    });
  });

  describe('onSelectedDrawingChanged', () => {
    it('should call resetPreviousScale() when onSelectedDrawingChanged() is triggered', fakeAsync(() => {
      const selectedDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: NOT_SET_SCALE_ID,
        },
        scaleId: null,
      };
      spyOn(stateService, 'selectDrawing');
      spyOn(stateService, 'loadAllScales');

      createComponent();
      spyOn(component.mainToolbar, 'openScaleSelector');

      component.onSelectedDrawingChanged(selectedDrawing);
      flush();

      expect(stateService.selectDrawing).toHaveBeenCalled();
      expect(stateService.loadAllScales).toHaveBeenCalled();
    }));

    it('should set isScaleSet  to true when it having scale value in  onSelectedDrawingChanged() ', fakeAsync(() => {
      const selectedDrawing = {
        id: 'mockDrawingId1',
        name: 'MockSVGDrawing',
        scale: {
          id: '1222',
        },
        scaleId: '1222',
      };
      createComponent().onSelectedDrawingChanged(selectedDrawing);
      flush();
      expect(component.isScaleSet).toBeTruthy();
    }));

    it('should call cancel run command, cancel split and cancel merge', () => {
      const selectedDrawing = {};

      createComponent();
      spyOn(component, 'cancelMerge');
      spyOn(component, 'cancelSplit');
      component.onSelectedDrawingChanged(selectedDrawing);

      expect(canvasManager.cancelRun as jasmine.Spy).toHaveBeenCalledWith(null);
      expect(component.cancelMerge).toHaveBeenCalled();
      expect(component.cancelSplit).toHaveBeenCalled();
    });

    it('should not cancel run if a linkedView run is in progress', () => {
      spyOn(linkedViewService, 'isLinkingInProgress').and.returnValue(true);
      (canvasManager.cancelRun as jasmine.Spy).calls.reset();

      createComponent().onSelectedDrawingChanged({});

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });

    it('should dispatch cancelRun when drawing is changed and MultiPageRunInProgress is not active', () => {
      const selectedDrawing = <any>{ id: 'drawing-id', scale: { id: 'test-1' } };

      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<any>{
        revisionId: 'some-id',
      });
      spyOnProperty(activeCanvasService, 'isMultiPageRunInprogress', 'get').and.returnValue(false);

      createComponent();
      spyOn(component, 'processCommand');

      fixture.detectChanges();
      component.onSelectedDrawingChanged(selectedDrawing);

      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    it('should isMultiPageRunDrawingChanged true when drawing changed', () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'some-id' });
      const selectedDrawingSubject = new BehaviorSubject(<any>{ id: 'some-id' });
      stateService.selectedDrawing$ = selectedDrawingSubject.asObservable();

      createComponent();

      selectedDrawingSubject.next(<any>{ id: 'new-drawing-id' });

      expect(component.isMultiPageRunDrawingChanged).toBeTruthy();
    });

    it('should isMultiPageRunDrawingChanged false when drawing changed and it is same as previous', () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'drawing-id' });
      stateService.selectedDrawing$ = of(<any>{ id: 'drawing-id' });

      createComponent();

      expect(component.isMultiPageRunDrawingChanged).toBeFalsy();
    });

    // I have added the following two tests under onSelectedDrawingChanged as they are directly related to this action but are being
    // statisfied in an indirect way. The current approach is to onSelection set the active drawing state, listen to active drawing state change
    // and fire the canvas drawing changed event.
    describe('canvasDrawingChanged', () => {
      it('should emit details of the drawing when the canvas drawing has been changed', () => {
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();
        const emits = [];
        createComponent();
        component.canvasDrawingChanged.subscribe((d) => emits.push(d));

        activeDrawingState.next({ id: 'drawing-id', isDigitalDrawing: true, name: 'drawing-name' } as Drawing);

        expect(emits.length).toEqual(1);
        expect(emits[0]).toEqual(
          jasmine.objectContaining({ drawingId: 'drawing-id', isDigitalDrawing: true, drawingName: 'drawing-name' })
        );
      });

      // This test is to ignore activeDrawing firing null. This cannot happen internally but due to the event being tied to external state
      // change we are getting temporarily receiving null values. That underlying issue needs to be addressed but will require re-thinking of how we load drawings.
      it('should not emit the canvas drawing has changed when the selected drawing is not defined', () => {
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();

        createComponent();

        const emits = [];
        component.canvasDrawingChanged.subscribe((d) => emits.push(d));
        fixture.detectChanges();

        activeDrawingState.next(null);

        expect(emits.length).toEqual(0);
      });
    });

    describe('drawing changed', () => {
      it('should call closeFilterAndViewsPanel for physical drawings if filter and views panel is open', () => {
        createComponent();
        spyOn(component, 'closeFilterAndViewsPanel');
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();
        component.isFilterAndViewsPanelOpen = true;

        component.ngOnInit(); // TODO: test without re-initializing
        fixture.detectChanges();

        activeDrawingState.next({ id: 'drawing-id', isDigitalDrawing: false, name: 'physical-drawing' } as Drawing);

        expect(component.closeFilterAndViewsPanel).toHaveBeenCalled();
      });

      it('should not call closeFilterAndViewsPanel for digital drawings', () => {
        createComponent();
        spyOn(component, 'closeFilterAndViewsPanel');
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();
        component.isFilterAndViewsPanelOpen = true;

        component.ngOnInit(); // TODO: test without re-initializing
        fixture.detectChanges();

        activeDrawingState.next({ id: 'drawing-id', isDigitalDrawing: true, name: 'digital-drawing' } as Drawing);

        expect(component.closeFilterAndViewsPanel).not.toHaveBeenCalled();
      });

      it('should not call closeFilterAndViewsPanel when filter and views panel is closed', () => {
        createComponent();
        spyOn(component, 'closeFilterAndViewsPanel');
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();
        component.isFilterAndViewsPanelOpen = false;

        component.ngOnInit(); // TODO: test without re-initializing
        fixture.detectChanges();

        activeDrawingState.next({ id: 'drawing-id', isDigitalDrawing: false, name: 'physical-drawing' } as Drawing);

        expect(component.closeFilterAndViewsPanel).not.toHaveBeenCalled();
      });
    });

    describe('onAutomateTakeoffPanelCancelled', () => {
      it('should set isAutomateTakeoffPanelOpen to false on panel cancelled', () => {
        createComponent().onAutomateTakeoffPanelCancelled();
        expect(component.isAutomateTakeoffPanelOpen).toBeFalsy();
      });
    });

    describe('onAdderOrElevationValueSubmitted', () => {
      it('should always set the adder-elevation form value', () => {
        createComponent();
        component.adderOrElevationValue = 0;

        component.onAdderOrElevationValueSubmitted(10.25);

        expect(component.adderOrElevationValue).toEqual(10.25);
      });

      it('should set adder value for the canvas if in "Adder" mode and update the current adder or elevation value for the estimate', () => {
        createComponent();
        const setElevationSpy = spyOn(component, 'setElevation');
        spyOn(stateService, 'updateCurrentAdderOrElevationValue');
        component.adderElevationMode = 'Adder';
        component.adderCanvasValue = 0;

        component.onAdderOrElevationValueSubmitted(10.25);

        expect(component.adderCanvasValue).toBe(10.25);
        expect(setElevationSpy).not.toHaveBeenCalled();
        expect(stateService.updateCurrentAdderOrElevationValue).toHaveBeenCalledWith(10.25);
      });

      it('should call to set elevation value if in "Elevation" mode', () => {
        createComponent();
        const setElevationSpy = spyOn(component, 'setElevation');
        component.adderElevationMode = 'Elevation';
        component.adderCanvasValue = 42;

        component.onAdderOrElevationValueSubmitted(10.25);

        expect(setElevationSpy).toHaveBeenCalledWith(10.25);
        expect(component.adderCanvasValue).toBe(42);
      });
    });
  });

  describe('onContentReady', () => {
    const parameters = [
      { input: 'autoCountSearchResultPopup', result: '0 16px' },
      { input: 'autoCountRepeatSearchPopup', result: '0 16px' },
      { input: 'autoCountSearchPatternPopup', result: '0' },
    ];
    parameters.forEach((parameter) => {
      it(`should set padding for dx-popup with id="${parameter.input}"`, () => {
        createComponent();

        const popup = fixture.debugElement.query(By.css('#' + parameter.input)).componentInstance as DxPopupComponent;
        const parentElement = document.createElement('div');
        const contentElement = { style: { padding: undefined }, parentElement };
        const args = {
          component: { _$content: [{ style: {} }], content: () => contentElement },
          element: { id: parameter.input },
        };

        popup.onContentReady.emit(args);

        expect(contentElement.style.padding).toEqual(parameter.result);
      });
    });

    it('it should set the overflow visible for the container of the dx-popup with id = autoCountSearchPatternPopup', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;

      const parentElement = document.createElement('div');
      parentElement.classList.add('dx-popup-normal');
      parentElement.style.overflow = undefined;

      const contentElement = {
        style: {
          padding: undefined,
        },
        parentElement,
      };

      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountSearchPatternPopup' },
      };

      popup.onContentReady.emit(args);

      expect(contentElement.parentElement.style.overflow).toEqual('visible');
      expect(contentElement.parentElement.classList.contains('dx-popup-normal')).toEqual(false);
      expect(contentElement.style.padding).toEqual('0');
    });

    it('it should disable the native scrolling for the container of the dx-popup with id = autoCountSearchPatternPopup', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;

      const parentElement = document.createElement('div');

      const contentElement = document.createElement('div');
      contentElement.classList.add('dx-popup-content-scrollable');
      parentElement.appendChild(contentElement);

      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountSearchPatternPopup' },
      };

      popup.onContentReady.emit(args);

      expect(contentElement.classList.contains('dx-popup-content-scrollable')).toEqual(false);
    });

    it('it should let the dropdown from ng-select to be scrollable', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;
      const contentElement = {
        style: { padding: undefined },
        parentElement: { style: { overflow: undefined } },
        onmousewheel: null,
      };
      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountSearchResultPopup' },
      };

      let target = document.createElement('test');
      target.className = 'ng-option';
      const e = {
        target,
        stopPropagation: jasmine.createSpy(),
      };

      popup.onContentReady.emit(args);
      contentElement.onmousewheel(e);

      expect(e.stopPropagation).toHaveBeenCalledWith();
    });

    it('it should not stop propagation on mouse wheel event if target is not ng-option', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;
      const contentElement = {
        style: { padding: undefined },
        parentElement: { style: { overflow: undefined } },
        onmousewheel: null,
      };
      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountSearchResultPopup' },
      };

      let target = document.createElement('test');
      target.className = '';
      const e = {
        target,
        stopPropagation: jasmine.createSpy(),
      };

      popup.onContentReady.emit(args);
      contentElement.onmousewheel(e);

      expect(e.stopPropagation).not.toHaveBeenCalledWith();
    });
  });

  describe('onMergeModeActivated', () => {
    it('should call toggleAnnotationMerge with true', () => {
      createComponent().onMergeModeActivated();

      expect(drawingCanvasSnackbarService.toggleAnnotationMerge).toHaveBeenCalledWith(true);
    });
  });

  describe('cancelMerge', () => {
    it('should call toggleAnnotationMerge with false and call cancelMerge on the canvasManager', () => {
      createComponent().onMergeModeCancelled();

      expect(canvasManager.cancelMerge).toHaveBeenCalled();
      expect(drawingCanvasSnackbarService.toggleAnnotationMerge).toHaveBeenCalledWith(false);
    });
  });

  describe('onMergeModeCancelled', () => {
    it('should call cancelMerge', () => {
      createComponent();
      spyOn(component, 'cancelMerge');

      component.onMergeModeCancelled();

      expect(component.cancelMerge).toHaveBeenCalled();
    });
  });

  describe('onSplitModeActivated', () => {
    it('should call toggleAnnotationSplit with true', () => {
      createComponent().onSplitModeActivated();

      expect(drawingCanvasSnackbarService.toggleAnnotationSplit).toHaveBeenCalledWith(true);
    });
  });

  describe('onSplitModeCancelled', () => {
    it('should call the cancelSplit method to cancel the split operation', () => {
      createComponent();
      spyOn(component, 'cancelSplit');

      component.onSplitModeCancelled();

      expect(component.cancelSplit).toHaveBeenCalled();
    });
  });

  describe('cancelSplit', () => {
    it('should call toggleAnnotationSplit with false and cancel the split operation', () => {
      createComponent().cancelSplit();

      expect(drawingCanvasSnackbarService.toggleAnnotationSplit).toHaveBeenCalledWith(false);
      expect(canvasManager.cancelSplit).toHaveBeenCalled();
    });
  });

  it('should remove review annotations when change drawing', () => {
    const drawing$ = new BehaviorSubject<Drawing>({ id: 'drawing-id1' } as Drawing);
    stateService.selectedDrawing$ = drawing$;
    createComponent();

    (canvasManager.removeReviewAnnotations as jasmine.Spy).calls.reset();
    drawing$.next({ id: 'drawing-id2' } as Drawing);

    expect(canvasManager.removeReviewAnnotations as jasmine.Spy).toHaveBeenCalled();
  });

  describe('onQuantitySubmitted()', () => {
    it('should call onQuantitySubmitted when click on save button of quantity popup', fakeAsync(() => {
      const mockObject = <any>[
        { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId: null },
        {
          groupType: 'connectedLine',
          groupId: 'a1',
          id: 'foo42',
          takeoffId: 'test',
          rawShape: JSON.stringify({ id: '2' }),
        },
      ];
      const fakeEvent = {
        action: 'save',
        groupCount: <any>{ countedLength: 12, countedCount: 0 },
        data: { objects: mockObject, options: { runEnded: false, isNew: false } },
      };
      (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
        annotations: [],
      });

      createComponent();
      const toggleQuantityPopupSpy = spyOn<any>(component, 'toggleQuantityPopup').and.callThrough();

      component.quantityEventData = fakeEvent.data;
      component.annotationGroups = [];
      component.onQuantitySubmitted(6);

      expect(toggleQuantityPopupSpy).toHaveBeenCalled();

      tick();
    }));
  });

  describe('onQuantityCanceled()', () => {
    it('should call cancelGroup once on repetitive calls for onQuantityCanceled', () => {
      const mockObject = <any>[
        { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId: null },
        { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId: null },
      ];
      const fakeEvent = {
        action: 'save',
        objects: mockObject,
      };
      createComponent();
      component.quantityEventData = fakeEvent;
      component.isIsoQuantityHandled = false;
      component.onQuantityCanceled();

      expect(canvasManager.cancelGroup as jasmine.Spy).toHaveBeenCalledWith('a1', false);

      component.onQuantityCanceled();

      expect(canvasManager.cancelGroup as jasmine.Spy).toHaveBeenCalledTimes(1);
    });

    it('should not call cancelGroup after onQuantitySubmitted', fakeAsync(() => {
      const mockObject = <any>[
        { groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId: null },
        {
          groupType: 'connectedLine',
          groupId: 'a1',
          id: 'foo42',
          takeoffId: 'test',
          rawShape: JSON.stringify({ id: '2' }),
        },
      ];
      const fakeEvent = {
        action: 'save',
        groupCount: <any>{ countedLength: 12, countedCount: 0 },
        data: { objects: mockObject, options: { runEnded: false, isNew: false } },
      };
      (annotationSerializer.groupObjects as jasmine.Spy<AnnotationSerializer['groupObjects']>).and.returnValue({
        annotations: [],
      });
      createComponent();
      component.quantityEventData = fakeEvent.data;
      component.isIsoQuantityHandled = true;
      component.annotationGroups = [];

      component.onQuantitySubmitted(6);
      component.onQuantityCanceled();
      flush();

      expect(canvasManager.cancelGroup as jasmine.Spy).not.toHaveBeenCalled();
    }));

    it('should call cancelGroup after onDataChanged', () => {
      const takeoffId = null;
      const mockObject = <any>{ groupType: 'connectedLine', groupId: 'a1', id: 'foo42', takeoffId };
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
      const fakeEvent = {
        action: 'save',
        data: { objects: mockCanvasObjects, options: { runEnded: false, isNew: true } },
      };

      createComponent();
      component.isIsometric = true;
      component.annotationGroups = <any>[{ id: '1' }];
      component.quantityEventData = fakeEvent.data;

      component.isIsoQuantityHandled = false;
      component.onQuantityCanceled();

      expect(canvasManager.cancelGroup as jasmine.Spy).toHaveBeenCalledWith('a1', false);
    });
  });

  describe('compareDrawings()', () => {
    it('should close the drawing list modal', () => {
      createComponent().compareDrawings();
      expect(component.isDrawingCompareListDialogVisible).toBe(false);
    });

    it('should not start drawing compare process, if scales of original and revised drawing are not equal, and should notify user about changing scale', () => {
      createComponent();
      spyOn(component, 'startDrawingCompare');
      component.activeDrawing = <any>{ id: 'abc', scaleId: '123' };
      component.revisedDrawingForCompare = <any>{ id: 'def', scaleId: '456' };
      component.compareDrawings();

      expect(component.showScaleChangeNotificationPopUp).toBeTruthy();
      expect(component.startDrawingCompare).not.toHaveBeenCalled();
    });

    it('should emit the drawings config if original and revised drawing are selected', () => {
      createComponent();
      spyOn(component.activateDrawingCompareMode, 'emit');
      component.activeDrawing = <any>{ id: 'abc' };
      component.revisedDrawingForCompare = <any>{ id: 'def' };
      const expected = {
        originalDrawing: component.activeDrawing,
        revisedDrawing: component.revisedDrawingForCompare,
      };

      component.compareDrawings();

      expect(component.activateDrawingCompareMode.emit).toHaveBeenCalledWith(expected);
    });

    [
      { activeDrawing: null, revisedDrawing: <any>{ id: 'def' }, expected: false },
      { activeDrawing: <any>{ id: 'abc' }, revisedDrawing: null, expected: false },
      { activeDrawing: null, revisedDrawing: null, expected: false },
    ].forEach(({ activeDrawing, revisedDrawing, expected }) => {
      it(`should NOT emit the drawings config when activeDrawing is ${JSON.stringify(
        activeDrawing
      )} and reviseDrawing is ${JSON.stringify(revisedDrawing)}`, () => {
        createComponent();
        spyOn(component.activateDrawingCompareMode, 'emit');
        component.activeDrawing = activeDrawing;
        component.revisedDrawingForCompare = revisedDrawing;

        component.compareDrawings();

        expect(component.activateDrawingCompareMode.emit).not.toHaveBeenCalled();
      });
    });
  });

  describe('onScaleChangeNotificationOk', () => {
    it('should close the scale change notification popup', () => {
      createComponent();

      component.onScaleChangeNotificationOk();

      expect(component.showScaleChangeNotificationPopUp).toBeFalsy();
    });

    it('should start the drawing compare process', () => {
      createComponent();
      spyOn(component, 'startDrawingCompare');

      component.onScaleChangeNotificationOk();

      expect(component.startDrawingCompare).toHaveBeenCalled();
    });
  });

  describe('onScaleChangeNotificationCancelled', () => {
    it('should close the notification pop up', () => {
      createComponent().onScaleChangeNotificationCancelled();

      expect(component.showScaleChangeNotificationPopUp).toBeFalsy();
    });
  });

  describe('drawingChangedCallBack', () => {
    it('should call changeDrawing with the event data', () => {
      const data = 'test';
      createComponent();
      const changeSpy = spyOn(component, 'changeDrawing');

      component.onNotifyUser({
        name: CANVAS_CALLBACK_NAME.changeDrawingCallBack,
        data,
      } as CanvasCallback);

      expect(changeSpy).toHaveBeenCalledWith(data);
    });
  });

  describe('updateAnnotationReviewCallback', () => {
    it('should updateAnnotationReviewStyle', () => {
      const target: any = {
        searchId: '_searchId_',
        className: '_className_',
        selectId: '_selectId_',
      };

      createComponent().onNotifyUser({
        name: CANVAS_CALLBACK_NAME.updateAnnotationReviewCallback,
        data: { target },
      } as CanvasCallback);

      expect(canvasManager.updateAnnotationReviewStyle as jasmine.Spy).toHaveBeenCalledWith(target);
    });

    it('should updateSelectedMatches', () => {
      const target: any = {
        searchId: 'search-Id1',
        className: 'match1',
        selected: false,
      };
      const selectedMatches: MatchSelection[] = [
        {
          searchId: 'search-Id1',
          className: 'match1',
          selected: false,
        },
      ];
      createComponent().onNotifyUser({
        name: CANVAS_CALLBACK_NAME.updateAnnotationReviewCallback,
        data: { target },
      } as CanvasCallback);

      expect(stateService.updateSelectedMatches as jasmine.Spy).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('updateCounted', () => {
    it('should not update counts if active drawing is not loaded', () => {
      const searchResult = {
        isDone: true,
      } as SearchResult;

      createComponent();
      component.activeDrawing.id = 'test-drawing-id';
      activeCanvasService.loadedDrawingId$ = of('not-test-drawing-id');

      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit(); // TODO: test without re-initializing
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should update counts if there are difference between old and new counted annotations ', () => {
      const oldAnnotations = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 150, top: 150 },
      ];
      const newGroups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[
            { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
          ],
        },
      ];
      const expected = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 },
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
      ];

      createComponent();
      annotationsFacade.annotationGroups$ = of(newGroups);
      component.allCountableAnnotations = oldAnnotations;

      component.activeDrawing.id = 'test-drawing-id';
      activeCanvasService.loadedDrawingId$ = of('test-drawing-id');
      stateService.isCountedUpdated$ = of(true);

      (annotationObjectInfo.getCountableAnnotationsForGroups as jasmine.Spy).and.returnValue(expected);
      const spyUpdateCounted = spyOn<any>(component, 'updateCounted');

      component.ngOnInit(); // TODO: test without re-initializing
      fixture.detectChanges();

      expect(spyUpdateCounted).toHaveBeenCalledWith(expected);
    });

    it('should not update counts if no search result is done', () => {
      const searchResult = {
        isDone: false,
        url: '_url_',
      } as SearchResult;

      createComponent();
      component.activeDrawing.id = 'test-drawing-id';
      component.activeDrawing.pngPath = '_url';
      activeCanvasService.loadedDrawingId$ = of('test-drawing-id');
      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit(); // TODO: test without re-initializing
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should not update counts if no search result does not belong to active drawing', () => {
      const searchResult = {
        isDone: true,
        url: '_other_url_',
      } as SearchResult;

      createComponent();
      component.activeDrawing.pngPath = '_url';
      component.activeDrawing.id = 'test-drawing-id';
      activeCanvasService.loadedDrawingId$ = of('test-drawing-id');
      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit(); // TODO: test without re-initializing
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).not.toHaveBeenCalled();
    });

    it('should update counts if search result is done, drawing is loaded on canvas and counted is not updated', () => {
      const searchResult = {
        isDone: true,
        url: '_pngPath_',
      } as SearchResult;
      const count: Count = {
        centerX: 20,
        centerY: 40,
        height: 100,
        width: 200,
      };

      createComponent();
      component.activeDrawing.id = 'test-drawing-id';
      component.activeDrawing.pngPath = '_pngPath_';

      (canvasManager.getExistingCounts as jasmine.Spy).and.returnValue([count]);
      activeCanvasService.loadedDrawingId$ = of('test-drawing-id');

      stateService.isCountedUpdated$ = of(false);
      stateService.activeDrawingSearches$ = of([searchResult]);

      component.ngOnInit(); // TODO: test without re-initializing
      fixture.detectChanges();

      expect(stateService.updateCounts as jasmine.Spy).toHaveBeenCalledWith('_pngPath_', [count]);
    });

    it('should not update counts if there are no changes for counted ', () => {
      const oldAnnotations = <any>[
        { id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 },
        { id: '12', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
      ];

      const groups = <any>[
        {
          id: '1',
          annotations: <any>[{ id: '11', groupType: AnnotationsConstants.GROUP_TYPE.pointGroup, left: 100, top: 100 }],
        },
        {
          id: '2',
          annotations: <any>[
            { id: '12', groupType: AnnotationsConstants.GROUP_TYPE.searchResults, left: 200, top: 200 },
          ],
        },
      ];
      annotationsFacade.annotationGroups$ = of(groups);
      createComponent();
      component.allCountableAnnotations = oldAnnotations;

      component.activeDrawing.id = 'test-drawing-id';
      activeCanvasService.loadedDrawingId$ = of('test-drawing-id');
      stateService.isCountedUpdated$ = of(true);

      (annotationObjectInfo.getCountableAnnotationsForGroups as jasmine.Spy).and.returnValue(oldAnnotations);
      const spyUpdateCounted = spyOn<any>(component, 'updateCounted');

      component.ngOnInit(); // TODO: test without re-initializing
      fixture.detectChanges();

      expect(spyUpdateCounted).not.toHaveBeenCalled();
    });
  });

  describe('isIsometricDrawingWithAnnotation', () => {
    using
      .cases(
        [{ isIsometric: true, result: true, options: { objects: <any>[{ id: 1 }, { id: 2 }] } }],
        [{ isIsometric: false, result: false, options: { objects: <any>[{ id: 1 }, { id: 2 }] } }],
        [{ isIsometric: true, result: false, options: { objects: null } }],
        [{ isIsometric: true, result: false, options: null }]
      )
      .it('should show/hide AutoCountPanel when AutoCountSearchResult change visibility', (value) => {
        createComponent();
        component.activeAnnotations = value.options;
        component.isIsometric = value.isIsometric;
        expect(component.isIsometricDrawingWithAnnotation).toEqual(value.result);
      });
  });

  describe('Rename Toolbar Item', () => {
    it('should show rename menu when the rename toolbar item is selected and auto-rename is enabled', () => {
      createComponent();
      component.isAutoRenameDrawingEnabled = true;
      component.onToolSelected({
        command: COMMAND.renameCurrentDrawing,
        state: false,
      } as CanvasCommand);
      expect(component.showRenameMenu).toBeTrue();
    });

    it('should hide the rename menu when the rename toolbar item is de-selected and auto-rename is enabled', () => {
      createComponent();
      component.isAutoRenameDrawingEnabled = true;

      component.onToolSelected({
        command: COMMAND.renameCurrentDrawing,
        state: true, // state when deselected
      } as CanvasCommand);

      expect(component.showRenameMenu).toBeFalse();
    });

    it('should NOT show rename menu when the rename toolbar item is selected and auto-rename is disabled ', () => {
      createComponent();
      component.isAutoRenameDrawingEnabled = false;

      component.onToolSelected({ command: COMMAND.renameCurrentDrawing, state: true } as CanvasCommand);

      expect(component.showRenameMenu).toBeFalse();
    });

    it('should show the rename dialog when the rename toolbar item is selected and auto-rename is disabled', () => {
      createComponent();
      component.isAutoRenameDrawingEnabled = false;

      component.onToolSelected({ command: COMMAND.renameCurrentDrawing, state: false } as CanvasCommand);

      expect(component.showManualRename).toBeTrue();
    });

    it('should hide the rename dialog when the rename toolbar item is deselected and auto-rename is disabled', () => {
      createComponent();
      component.isAutoRenameDrawingEnabled = false;

      component.onToolSelected({ command: COMMAND.renameCurrentDrawing, state: true } as CanvasCommand);

      expect(component.showManualRename).toBeFalse();
    });
  });

  describe('onSelectRenameMenuOption', () => {
    [
      { option: RenameMenuOptions.ManualRename, expected: true },
      { option: RenameMenuOptions.AutoRename, expected: false },
      { option: null, expected: false },
    ].forEach((testCase) => {
      it('should ONLY set showManualRenameDrawing when the ManualRename option is selected', () => {
        createComponent();
        component.onSelectRenameMenuOption(testCase.option);

        fixture.detectChanges();

        expect(component.showManualRenameDrawing).toBe(testCase.expected);
      });
    });
  });

  describe('ngOnDestroy', () => {
    it('should cancel any pending Merges', () => {
      createComponent();
      spyOn(component, 'cancelMerge');
      spyOn(component, 'cancelSplit');

      component.ngOnDestroy();

      expect(component.cancelMerge).toHaveBeenCalled();
      expect(component.cancelSplit).toHaveBeenCalled();
    });
  });

  describe('multiPageRun', () => {
    beforeEach(() => {
      activeCanvasService.multiPageRunInprogress$ = of(false);
      activeCanvasService.currentMultiPageRunInfo$ = EMPTY;

      createComponent();

      component.isMultiPageRunInProgress$ = of(false);
    });

    describe('activateMultiPageRunTool()', () => {
      it('should set multi page run info', () => {
        createComponent().activateMultiPageRun({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

        expect(activeCanvasService.setMultiPageRunInfo).toHaveBeenCalledWith({
          revisionId: 'drawing-id-1',
        } as MultiPageRunInfo);
      });

      it('should open drawing selector if drawings panel is NOT shown', () => {
        createComponent();
        spyOn(component.drawingTab, 'toggleMenu');
        component.showDrawingsPanel = false;

        component.activateMultiPageRun({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

        expect(component.drawingTab.toggleMenu).toHaveBeenCalled();
      });

      it('should NOT open drawing selector if drawings panel is shown', () => {
        createComponent();
        spyOn(component.drawingTab, 'toggleMenu');
        component.showDrawingsPanel = true;

        component.activateMultiPageRun({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

        expect(component.drawingTab.toggleMenu).not.toHaveBeenCalled();
      });
    });

    it(`should display multiPageRun select snackbar when drawing has not changed`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{
        revisionId: 'mockDrawingId1',
        scale: { id: 'test' },
        scaleId: 'test',
      });

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`should display multiPageRun in progress snackbar when drawing has changed to one with a set scale`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{
        revisionId: 'drawing-id-test',
        scale: { id: 'test' },
        scaleId: 'test',
      });
      stateService.selectedDrawing$ = of(<any>{ scaleId: 'test' });

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`should display multiPageRun no scale snackbar when drawing has changed to one without a set scale`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'drawing-id-test' });
      stateService.selectedDrawing$ = of(<any>{ scaleId: NOT_SET_SCALE_ID });

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
    });

    it(`should hide all multiPageRun snackbars when multi page run is not in progress`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(null);

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`onMultiPageRunCancelled should cancel run`, () => {
      createComponent().onMultiPageRunCancelled();
      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
    });

    it('should display hover panel and set hoverInfo when displayTooltipCallBack received with display=true and groupType is not linkedView', fakeAsync(() => {
      drawingsFacade.allDrawings$ = <any>of([{ id: 'drawingId', name: 'drawing name' }]);
      createComponent();

      const multiDrawingLink = {
        linkRevisionId: 'drawingId',
      };
      const data = {
        tooltipInfo: {
          display: true,
          object: { multiDrawingLink },
          coords: { x: 1, y: 1 },
        },
      };
      const event = { name: CANVAS_CALLBACK_NAME.displayTooltipCallBack, data: data } as CanvasCallback;
      component.onNotifyUser(event);
      expect(component.hoverInfo).toEqual({
        multiDrawingLink: { linkRevisionId: 'drawingId', linkDrawingName: 'drawing name' },
      });
      expect(component.displayHoverPanel).toBeTruthy();
    }));

    it('should display hover panel and set hoverInfo when displayTooltipCallBack received with display=true and groupType is linkedView', fakeAsync(() => {
      drawingsFacade.allDrawings$ = of([{ id: 'drawingId', name: 'drawing name' }]) as any;

      createComponent();
      const data = {
        tooltipInfo: {
          display: true,
          object: { groupType: 'linkedView', linkedView: { linkedViewPartnerDrawingId: 'drawingId' } },
          coords: { x: 1, y: 1 },
        },
      };
      const event = { name: CANVAS_CALLBACK_NAME.displayTooltipCallBack, data } as CanvasCallback;
      component.onNotifyUser(event);
      expect(component.hoverInfo).toEqual(
        jasmine.objectContaining({
          linkedView: { linkedViewPartnerDrawingId: 'drawingId', linkDrawingName: 'drawing name' },
        })
      );
      expect(component.displayHoverPanel).toBeTruthy();
    }));

    it('should hide hover panel and clear hoverInfo when displayTooltipCallBack received with display=false', fakeAsync(() => {
      const data = { tooltipInfo: { display: false } };
      const event = { name: CANVAS_CALLBACK_NAME.displayTooltipCallBack, data: data } as CanvasCallback;

      createComponent().onNotifyUser(event);

      expect(component.hoverInfo).toBe(null);
      expect(component.displayHoverPanel).toBeFalsy();
    }));

    it('should handle change drawing', () => {
      createComponent();
      spyOn(component, 'onSelectedDrawingChanged');

      component.changeDrawing('1');

      expect(component.onSelectedDrawingChanged).toHaveBeenCalled();
    });

    it('should handle change drawing invalid drawing id', () => {
      createComponent();
      spyOn(component, 'onSelectedDrawingChanged');

      component.changeDrawing('invalid-id');

      expect(component.onSelectedDrawingChanged).not.toHaveBeenCalled();
    });
  });

  describe('onHoverPanelEvent', () => {
    it('should call changeDrawing with the drawingId', () => {
      createComponent();
      const data = { linkType: LinkType.MultiDrawingLink, drawingId: '1' };
      const changeSpy = spyOn(component, 'changeDrawing');

      component.onHoverPanelEvent(data);

      expect(changeSpy).toHaveBeenCalledWith(data.drawingId);
    });

    it('should call onNavigateToLinkedView with data', () => {
      createComponent();
      const data = { linkType: LinkType.LinkedViewLink, drawingId: '1' };
      const changeSpy = spyOn(component, 'onNavigateToLinkedView');

      component.onHoverPanelEvent(data);

      expect(changeSpy).toHaveBeenCalledWith(data);
    });
  });

  describe('hasVisibleAnnotations', () => {
    [null, undefined, false].forEach((value) => {
      it(`should return true for ${value}`, () => {
        createComponent();
        const objects = [{ id: '1', hidden: value }] as UngroupedAnnotation[];
        component.activeAnnotations = { objects };

        expect(component.hasVisibleAnnotations).toEqual(true);
      });

      it(`should return false if annotation is hidden`, () => {
        createComponent();
        const objects = [{ id: '1', hidden: true }] as UngroupedAnnotation[];
        component.activeAnnotations = { objects };

        expect(component.hasVisibleAnnotations).toEqual(false);
      });
    });
  });

  describe('create style modal', () => {
    it('should hide the modal on onCreateStyleCanceled', () => {
      spyOn(stylesFacade, 'toggleCreateStyleDialog');
      createComponent().onCreateStyleCanceled();
      expect(stylesFacade.toggleCreateStyleDialog).toHaveBeenCalled();
    });

    it('should call isCreateStylePopupVisible$', () => {
      createComponent().isCreateStylePopupVisible$.subscribe((data) => {
        expect(data).toBeFalsy();
        // TODO: done?
      });
    });
  });

  describe('onCancelCurrentTakeoff', () => {
    it('should cancel the current takeoff', () => {
      createComponent();
      spyOn(component.cancelCurrentTakeoff, 'emit');

      component.onCancelCurrentTakeoff();

      expect(component.cancelCurrentTakeoff.emit).toHaveBeenCalled();
    });
  });

  describe('onNavigateToLinkedView', () => {
    it('should navigate to the linked view', () => {
      const link = { drawingId: 'dummy-id', viewport: { a: 1, tx: 2, ty: 3 } };

      createComponent().onNavigateToLinkedView(link);
      fixture.detectChanges();

      expect(canvasManager.setDrawingView).toHaveBeenCalledWith(link.drawingId, link.viewport);
    });
  });

  describe('ngOnInit()', () => {
    it('should ensure all snackbars are hidden', () => {
      createComponent();

      expect(drawingCanvasSnackbarService.hideAllSnackbars).toHaveBeenCalled();
    });

    it('should call selectObjectsByTakeoffId from canvas manager on init when takeoffIdToSelect has value', () => {
      fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.takeoffIdToSelect = new BehaviorSubject('3');
      fixture.detectChanges();

      expect(canvasManager.selectObjectsByTakeoffId).toHaveBeenCalledWith('3', false);
    });

    [undefined, null].forEach((takeoffId) => {
      it('should not call selectObjectsByTakeoffId from canvas manager on init when takeoffIdToSelect has no value', () => {
        createComponent();
        component.takeoffIdToSelect = new BehaviorSubject(takeoffId);
        fixture.detectChanges();

        expect(canvasManager.selectObjectsByTakeoffId).not.toHaveBeenCalled();
      });
    });

    describe('detachedWindow', () => {
      let detachedMessageSubject: Subject<DetachedMessage>;

      beforeEach(() => {
        detachedMessageSubject = new Subject<DetachedMessage>();
        (multiWindowService.onMessage as jasmine.Spy).and.returnValue(
          detachedMessageSubject.asObservable() as Observable<Message>
        );
      });

      describe('event = "annotationsUpdated"', () => {
        it('should reload annotations if activeDrawing == activeDrawing from secondary window', () => {
          (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

          createComponent();
          detachedMessageSubject.next({
            data: { drawingId: 'mockDrawingId1' },
            event: 'annotationsUpdated',
          });

          expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('mockDrawingId1');
        });

        it('should NOT reload annotations if activeDrawing != activeDrawing from secondary window', () => {
          createComponent();
          (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

          detachedMessageSubject.next({
            data: { drawingId: 'active-drawing-Id-from-secondary-window' },
            event: 'annotationsUpdated',
          });

          expect(annotationsFacade.loadAnnotationsForDrawing).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('showRenameCurrentDrawingForm', () => {
    [true, false].forEach((value) => {
      it(`should set the showRenameCurrentDrawingForm to ${value} when state is ${value}`, () => {
        sharedGraphicalTakeoffFacade.showRenameCurrentDrawingForm$ = of(value);
        createComponent();
        expect(component.showRenameCurrentDrawingForm).toEqual(value);
      });
    });
  });

  describe('onCloseCurrentOverlay', () => {
    it('should set currentDrawingOverlay to null and call savedOverlaysService', () => {
      const overlaysService = TestBed.inject(SavedOverlaysService);
      spyOn(overlaysService, 'closeOverlayClicked');
      createComponent();
      component.currentDrawingOverlay = <any>{ id: 'test' };

      component.onCloseCurrentOverlay();

      expect(component.currentDrawingOverlay).toBeNull();
      expect(overlaysService.closeOverlayClicked).toHaveBeenCalled();
    });
  });

  describe('Auto Rename', () => {
    describe('AutoRenameDrawingEnabled Flag', () => {
      [true, false].forEach((value) => {
        it(`should set the isAutoRenameDrawingEnabled to ${value} when state is ${value}`, () => {
          stateService.autoRenameDrawingEnabled$ = of(value);
          createComponent();
          expect(component.isAutoRenameDrawingEnabled).toEqual(value);
        });
      });
    });

    it('should show the auto rename panel when the auto-rename menu option is selected', () => {
      createComponent();
      component.onSelectRenameMenuOption(RenameMenuOptions.AutoRename);

      fixture.detectChanges();

      expect(component.showAutoRenameDrawingPanel).toBeTrue();
    });

    it('should start auto rename process when auto rename option is selected', () => {
      createComponent().onSelectRenameMenuOption(RenameMenuOptions.AutoRename);

      expect(autoRenameFacade.autoRenameStarted).toHaveBeenCalledWith({
        id: component.activeDrawing.id,
        name: component.activeDrawing.name,
        imageUrl: component.activeDrawing.pngPath,
      });
    });

    it('should toggle the rename drawing form on panel cancelled', () => {
      const autoRenameCancelledSubject = new Subject<any>();
      const autoRenameFacade = TestBed.inject(AutoRenameFacade);
      autoRenameFacade.autoRenameCancelled$ = autoRenameCancelledSubject.asObservable();
      createComponent();

      (sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm as jasmine.Spy).calls?.reset();

      autoRenameCancelledSubject.next({});

      expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
    });

    describe('autoRenameCompleted$', () => {
      it('should toggle the rename drawing form when auto rename completed', () => {
        const sharedGraphicalTakeoffFacade = TestBed.inject(SharedGraphicalTakeoffFacade);
        const autoRenameCompletedSubject = new Subject<any>();
        const autoRenameFacade = TestBed.inject(AutoRenameFacade);
        autoRenameFacade.autoRenameCompleted$ = autoRenameCompletedSubject.asObservable();
        createComponent();
        (sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm as jasmine.Spy).calls?.reset();

        autoRenameCompletedSubject.next({});

        expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
      });

      it('should load renamed drawings when auto rename completed', () => {
        stateService.selectedEstimateId$ = of('estimate-id-1');
        const drawingsFacade = TestBed.inject(DrawingsFacade);
        spyOn(drawingsFacade, 'loadAll');
        const autoRenameCompletedSubject = new Subject<any>();
        const autoRenameFacade = TestBed.inject(AutoRenameFacade);
        autoRenameFacade.autoRenameCompleted$ = autoRenameCompletedSubject.asObservable();
        createComponent();

        autoRenameCompletedSubject.next({});

        expect(drawingsFacade.loadAll).toHaveBeenCalledWith('estimate-id-1');
      });
    });

    describe('Auto Rename snapshot', () => {
      it('should place the canvas into pattern search mode', () => {
        const snapshotAreaSelectedSubject = new Subject<any>();
        const autoRenameFacade = TestBed.inject(AutoRenameFacade);
        autoRenameFacade.snapshotAreaSelected$ = snapshotAreaSelectedSubject.asObservable();
        createComponent();
        const canvasCommandSpy = spyOn(component.canvasComponent, 'processCommand');

        snapshotAreaSelectedSubject.next({});

        expect(canvasCommandSpy).toHaveBeenCalledWith(
          jasmine.objectContaining({ id: toolsProvider.autoRenameDrawing.id })
        );
      });

      it('should reset active tool when auto rename snapshot selection cancelled ', () => {
        const snapshotSelectionCancelledSubject = new Subject<any>();
        const autoRenameFacade = TestBed.inject(AutoRenameFacade);
        autoRenameFacade.snapshotSelectionCancelled$ = snapshotSelectionCancelledSubject.asObservable();
        const canvasCommandBuilder = TestBed.inject(CanvasCommandBuilder);
        spyOn(canvasCommandBuilder, 'buildSimpleCommand')
          .withArgs(COMMAND.resetActiveTool, null)
          .and.returnValue({ command: COMMAND.resetActiveTool } as CanvasCommand);
        createComponent();
        spyOn(component.canvasComponent, 'processCommand');

        snapshotSelectionCancelledSubject.next({});

        expect(component.canvasComponent.processCommand).toHaveBeenCalledWith(
          jasmine.objectContaining({ command: COMMAND.resetActiveTool })
        );
      });

      it('should emit action when pattern search for auto rename completes', () => {
        const patternArgs = {
          patternWidth: 100,
          patternHeight: 200,
          patternX: 123,
          patternY: 543,
        };
        createComponent();
        component.activeDrawing = { pngPath: 'png-path', rotation: 180 } as any;

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
          data: { ...patternArgs, source: toolsProvider.autoRenameDrawing.id },
        } as any);
        expect(autoRenameFacade.snapshotTaken).toHaveBeenCalledWith(
          jasmine.objectContaining({
            ...patternArgs,
          })
        );
      });
    });

    describe('Rename Menu >', () => {
      beforeEach(() => {
        createComponent();
        component.showRenameCurrentDrawingForm = true;
        fixture.detectChanges();
      });

      describe('Configuration', () => {
        let renameMenu: DxPopupTestDoubleComponent;
        beforeEach(() => {
          renameMenu = fixture.debugElement
            .query(By.css('#renameDrawingMenuDropdown'))
            .injector.get(DxPopupTestDoubleComponent);
        });

        it('should set auto height', () => {
          expect(renameMenu.height).toEqual('auto');
        });

        it('should set auto width', () => {
          expect(renameMenu.width).toEqual('auto');
        });

        it('should set container which menu reside in', () => {
          expect(renameMenu.container).toEqual(`#${toolsProvider.renameCurrentDrawing.id}`);
        });

        it('should not shadow beside the menu', () => {
          expect(renameMenu.shading).toBeFalsy();
        });

        it('should not show the close button', () => {
          expect(renameMenu.showCloseButton).toBeFalsy();
        });

        it('should not show the title', () => {
          expect(renameMenu.showTitle).toBeFalsy();
        });
      });

      it('should show the menu items when rename icon is click', () => {
        component.isRenameDrawingActive = true;
        component.isAutoRenameDrawingEnabled = true;
        component.showManualRenameDrawing = false;
        component.showAutoRenameDrawingPanel = false;
        fixture.detectChanges();

        const renameDrawingMenu = fixture.debugElement
          .query(By.directive(RenameDrawingMenuComponent))
          .injector.get(RenameDrawingMenuComponent);
        expect(renameDrawingMenu).not.toBeNull();
      });

      it('should show the menu items when rename icon is click', () => {
        component.isRenameDrawingActive = true;
        component.showManualRenameDrawing = true;
        fixture.detectChanges();

        const manualDrawingRename = fixture.debugElement
          .query(By.directive(RenameDrawingComponent))
          .injector.get(RenameDrawingComponent);
        expect(manualDrawingRename).not.toBeNull();
      });
    });
  });

  describe('detachPrimaryDrawingWindow', () => {
    it('should exit function when primary drawing window is already detached', () => {
      createComponent();
      component.isPrimaryDrawingWindowDetached = true;
      const windowOpenSpy = spyOn(window, 'open');

      component.detachPrimaryDrawingWindow();

      expect(windowOpenSpy).not.toHaveBeenCalled();
    });

    [undefined, {}].forEach((testData) => {
      it("should exit function when activeDrawing or it's Id are not set", () => {
        createComponent();
        component.isPrimaryDrawingWindowDetached = false;
        component.activeDrawing = testData as Drawing;
        const windowOpenSpy = spyOn(window, 'open');

        component.detachPrimaryDrawingWindow();

        expect(component.isPrimaryDrawingWindowDetached).toBeTrue();
        expect(windowOpenSpy).not.toHaveBeenCalled();
      });
    });

    it('should exit function when primary drawing window is already detached', () => {
      createComponent();
      component.isPrimaryDrawingWindowDetached = false;
      component.activeDrawing = {
        id: 'activeDrawingId',
      } as Drawing;
      const detachedWindow = {} as Window;
      const windowOpenSpy = spyOn(window, 'open').and.returnValue(detachedWindow);

      component.detachPrimaryDrawingWindow();

      expect(windowOpenSpy).toHaveBeenCalledTimes(1);
      expect(detachedWindow['stateOptions']).toEqual({
        activeDrawingId: 'activeDrawingId',
        isPrimaryDrawingDetached: true,
      });
    });
  });
});
