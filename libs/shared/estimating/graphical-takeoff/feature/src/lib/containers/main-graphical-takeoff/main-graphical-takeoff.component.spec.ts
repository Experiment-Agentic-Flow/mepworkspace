import { Directive, Input, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { RouterTestingModule } from '@angular/router/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { PopupType, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AdderElevationPaneComponent,
  AnnotationFiltersService,
  AnnotationFlyoutComponent,
  AnnotationPropertiesComponent,
  CalibrateDrawingPaneComponent,
  CanvasAlertComponent,
  CreateWorkspacePopupComponent,
  DebugToolsPanelComponent,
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
} from '@hcworkspace/shared/estimating/annotations/model';
import {
  AnnotationObjectInfo,
  AnnotationSerializer,
  AnnotationsConstants,
} from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutoRenameDrawingsContainerComponent } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutoCountReviewInGridComponent,
  AutoCountSearchPopupComponent,
  AutoCountSidePanelComponent,
  AutocountRepeatSearchComponent,
} from '@hcworkspace/shared/estimating/autocount/feature';
import {
  AutocountContext,
  AutocountContextType,
  Count,
  Match,
  MatchSelection,
  PatternSearchArea,
  ResultsToDraw,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { NOT_SET_SCALE_ID, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  ActiveCanvasService,
  CanvasManager,
  ObjectsSelectedCallbackData,
  SaveWorkspaceCallbackData,
  SharedGraphicalTakeoffFacade,
  TOOLS,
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
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointCreateComponent } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
  DxoPositionTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { AutoSelectDirective } from '@hcworkspace/shared/user-interface/auto-select';
import { MepInfographicComponent } from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { FeatureSnackbarConfig, SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { DxPopupComponent } from 'devextreme-angular';
import { Guid } from 'guid-typescript';
import { using } from 'jasmine-test-cases';
import { AutocountReviewOnDrawingBottomPanelComponent } from 'libs/shared/estimating/autocount/feature/src/lib/components/autocount-review-on-drawing-bottom-panel/autocount-review-on-drawing-bottom-panel.component';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { Message, MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, EMPTY, NEVER, Observable, ReplaySubject, Subject, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { AddImageComponent } from '../../components/add-image/add-image.component';
import { CanvasNavigationToolbarComponent } from '../../components/canvas-navigation-toolbar/canvas-navigation-toolbar.component';
import { CanvasComponent } from '../../components/canvas/canvas.component';
import { CanvasLayoutComponent } from '../../components/canvas/layout/canvas-layout.component';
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
  QuantityEventData,
} from '../../services/canvas-callback.handler';
import { DrawingCanvasSnackbarService } from '../../services/drawing-canvas-snackbar-service';
import { ExportService } from '../../services/export.service';
import { LinkedViewService } from '../../services/linked-view.service';
import { SavedOverlaysService } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { ToolsProvider } from '../../services/tools.provider';
import { MainGraphicalTakeoffComponent } from './main-graphical-takeoff.component';

describe('MainGraphicalTakeoffComponent', () => {
  let activeCanvasService: ActiveCanvasService;
  let annotationFiltersService: AnnotationFiltersService;
  let annotationObjectInfo: AnnotationObjectInfo;
  let annotationSerializer: AnnotationSerializer;
  let annotationsFacade: AnnotationsFacade;
  let autocountFacade: AutocountFacade;
  let canvasCallbackHandler: CanvasCallbackHandler;
  let canvasManager: CanvasManager;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
  let drawingsFacade: DrawingsFacade;
  let estimatesFacade: EstimatesFacade;
  let exportService: ExportService;
  let linkedViewService: LinkedViewService;
  let multiWindowService: MultiWindowService;
  let savedOverlaysService: SavedOverlaysService;
  let scalesService: ScalesService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;
  let stylesFacade: StylesFacade;
  let toastService: MepToastService;
  let toolsProvider: ToolsProvider;
  let symbolPointsFacade: SymbolPointsFacade;

  beforeEach(async () => {
    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);
    (annotationSerializer.ungroup as jasmine.Spy).and.returnValue([]);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    spyOnAllFunctions(annotationObjectInfo);

    autocountFacade = MockService(AutocountFacade, {
      activeContext$: EMPTY,
      drawResults$: EMPTY,
      inReviewOnDrawing$: EMPTY,
      reviewOnDrawing$: EMPTY,
      reviewSymbolsInGrid$: EMPTY,
      selectedSearchId$: EMPTY,
      selectedSearch$: of({ searchId: 'searchId', isAutomated: false } as SearchResult),
    });
    spyOnAllFunctions(autocountFacade);

    exportService = MockService(ExportService);
    spyOnAllFunctions(exportService);
    (exportService.exportDrawingWithAnnotations as jasmine.Spy).and.callFake(() => Promise.resolve());

    multiWindowService = MockService(MultiWindowService);
    spyOn(multiWindowService, 'onMessage').and.returnValue(EMPTY as Observable<Message>);

    stateService = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      activeDrawingScale$: EMPTY,
      currentDrawingScale$: EMPTY,
      enableAddersElevation$: of(true),
      currentAdderOrElevationValue$: of(null),
      allActiveDrawings$: of([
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
      canDeleteLinkedAnnotations() {},
      setScaleOnDrawing: jasmine.createSpy('setScaleOnDrawing') as any,
      saveCalibratedDrawingScale: jasmine.createSpy('saveCalibratedDrawingScale') as any,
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
      deleteDrawingOverlay() {},
      getDrawingOverlays() {},
    });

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

    activeCanvasService = MockService(ActiveCanvasService, {
      activeTool$: new BehaviorSubject(undefined),
      nextTakeoff$: EMPTY,
      takeoffEditingDisabled$: of(false),
      isMultiPageRunInProgress$: of(false),
      currentMultiPageRunInfo$: EMPTY,
      loadedDrawingId$: new BehaviorSubject<string>(null) as Observable<string>,
    });
    spyOnAllFunctions(activeCanvasService);

    linkedViewService = MockService(LinkedViewService);
    spyOn(linkedViewService, 'getTemporaryLinksForDrawing').and.returnValue([]);
    linkedViewService.linkingInProgress$ = of(false);

    canvasCallbackHandler = MockService(CanvasCallbackHandler);
    spyOnAllFunctions(canvasCallbackHandler);

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    annotationsFacade = MockService(AnnotationsFacade, {
      activeCanvasCommand$: EMPTY,
      annotationGroups$: of([]),
      currentAnnotation$: EMPTY,
      isAnnotationScaleUpdated$: EMPTY,
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationGroups$: of([]),
      selectedAnnotationsAdderElevation$: EMPTY,
      selectedCircleAnnotations$: of([]),
    });
    spyOnAllFunctions(annotationsFacade);

    drawingsFacade = MockService(DrawingsFacade);
    drawingsFacade.allActiveDrawings$ = of([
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

    const autoRenameApi = MockService(AutoRenameApi, {
      cancelAutoRename: () => {},
      snapshotTaken: () => {},
      startAutoRename: () => {},
      autoRenameCancelled$: EMPTY,
      autoRenameCompleted$: EMPTY,
    });

    annotationFiltersService = MockService(AnnotationFiltersService, {
      baseFilters$: NEVER,
    });
    spyOnAllFunctions(annotationFiltersService);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

    savedOverlaysService = MockService(SavedOverlaysService);

    symbolPointsFacade = MockService(SymbolPointsFacade, {
      activeContext: signal<SymbolPointContext>({ type: SymbolPointContextType.none }),
    });
    spyOnAllFunctions(symbolPointsFacade);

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
        MockComponent(AutoCountReviewInGridComponent),
        MockComponent(AutocountReviewOnDrawingBottomPanelComponent),
        MockComponent(AutoCountSidePanelComponent),
        MockComponent(CalibrateDrawingPaneComponent),
        MockComponent(CanvasAlertComponent),
        MockComponent(CanvasComponent),
        MockComponent(CanvasLayoutComponent),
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
        MockComponent(SymbolPointCreateComponent),
        MockComponent(AddImageComponent),
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        MultiWindowModule,
        SharedLegacyUiModule,
        RouterTestingModule,
      ],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: AnnotationFiltersService, useValue: annotationFiltersService },
        { provide: AnnotationObjectInfo, useValue: annotationObjectInfo },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AutoRenameApi, useValue: autoRenameApi },
        { provide: CanvasCallbackHandler, useValue: canvasCallbackHandler },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: EstimatesFacade, useValue: estimatesFacade },
        { provide: ExportService, useValue: exportService },
        { provide: LinkedViewService, useValue: linkedViewService },
        { provide: MepToastService, useValue: toastService },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: SavedOverlaysService, useValue: savedOverlaysService },
        { provide: ScalesService, useValue: scalesService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: Store, useValue: { select: () => EMPTY, dispatch: () => {}, pipe: () => {} } },
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
      ],
    }).compileComponents();

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  let component: MainGraphicalTakeoffComponent;
  let fixture: ComponentFixture<MainGraphicalTakeoffComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
    symbolPointsFacade.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });
  });

  function createComponent() {
    fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    (canvasManager.cancelRun as jasmine.Spy).calls.reset();
    return component;
  }

  function expectMostRecentCallToBe(spy, ...args) {
    const mostRecentArgs = (spy as jasmine.Spy).calls.mostRecent().args;
    expect(mostRecentArgs).toEqual(args);
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('signal effects', () => {
    it('should call drawingCanvasSnackbarService.toggleManageSymbolPoints when symbolPoint context is set to drawing', () => {
      symbolPointsFacade.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });

      createComponent();

      spyOn(component.canvasComponent, 'processCommand');

      symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.drawing });

      fixture.detectChanges();

      expect(canvasManager.cancelRun).toHaveBeenCalled();
      expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleManageSymbolPoints, true);
      expect(component.canvasComponent.processCommand).toHaveBeenCalledWith(toolsProvider.customSymbolPoint);
    });

    it('should not call drawingCanvasSnackbarService.toggleManageSymbolPoints when symbolPoint context is set to defining', () => {
      symbolPointsFacade.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.drawing });

      createComponent();

      spyOn(component.canvasComponent, 'processCommand');

      symbolPointsFacade.activeContext.set({
        type: SymbolPointContextType.defining,
        area: {} as PatternSearchArea,
        sourcePngUrl: '',
      });

      fixture.detectChanges();

      expect(canvasManager.cancelRun).toHaveBeenCalled();
      expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleManageSymbolPoints, false);
      expect(component.canvasComponent.processCommand).not.toHaveBeenCalled();
    });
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
      spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(false);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: { id: 'existing-scale-id' },
        scaleId: 'existing-scale-id',
      } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({
        id: 'drawingId-1',
        scale: { id: 'test-scale-id' },
        scaleId: 'test-scale-id',
      } as Drawing);

      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    it('should not cancel run when scale changed, but no scale was previously set', () => {
      spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(false);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: null,
        scaleId: NOT_SET_SCALE_ID,
      } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      createComponent().ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

      selectedDrawingSubject.next({
        id: 'drawingId-1',
        scale: { id: 'test-scale-id' },
        scaleId: 'test-scale-id',
      } as Drawing);

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });

    it('should not cancel run when drawing is changed and multi-page run is in progress', () => {
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue({} as MultiPageRunInfo);
      spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(true);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject;

      createComponent().ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).calls.reset();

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
    activeCanvasService.isMultiPageRunInProgress$ = of(false);

    createComponent();

    component.scales$.subscribe((scales) => {
      expect(scales.length).toEqual(1);
    });
  });

  it('should not filter scales$ when activeDrawing is undefined', () => {
    stateService.selectedDrawing$ = of(undefined);
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[{ id: 'test-1', scaleType: ScaleType.Calibrated }]);
    activeCanvasService.isMultiPageRunInProgress$ = of(false);

    createComponent();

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
    activeCanvasService.isMultiPageRunInProgress$ = of(true);

    createComponent();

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
      autocountFacade.inReviewOnDrawing$ = of(false);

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
      autocountFacade.inReviewOnDrawing$ = of(false);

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
      autocountFacade.inReviewOnDrawing$ = of(false);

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
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');
      autocountFacade.inReviewOnDrawing$ = of(true);

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });
  });

  describe('multipleAnnotationGroupsSelectedConfig$', () => {
    it('should only emit snackbar config if there are 2 or more annotation groups selected', async () => {
      const selectedAnnotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      annotationsFacade.selectedAnnotationGroups$ = selectedAnnotationGroups$;

      createComponent();

      // nothing selected, should NOT show snackbar
      {
        const result = await firstValueFrom(component.multipleAnnotationGroupsSelectedConfig$);
        expect(result).toBeUndefined();
      }

      // single group selected, should NOT show snackbar
      selectedAnnotationGroups$.next([{}] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.multipleAnnotationGroupsSelectedConfig$);
        expect(result).toBeUndefined();
      }

      // 2 groups selected, should show snackbar with "2"
      selectedAnnotationGroups$.next([{}, {}] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.multipleAnnotationGroupsSelectedConfig$);
        expect(result.content).toEqual('2 sharedGraphicalTakeoffFeature.annotationGroupsSelected');
      }

      // 3 groups selected, should show snackbar with "3"
      selectedAnnotationGroups$.next([{}, {}, {}] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.multipleAnnotationGroupsSelectedConfig$);
        expect(result.content).toEqual('3 sharedGraphicalTakeoffFeature.annotationGroupsSelected');
      }
    });
  });

  describe('autoTakeoffSearchResultsCount$', () => {
    it('should emit count of autoTakeoffSearch results if all conditions are met', async () => {
      const activeDrawingSearches$ = new BehaviorSubject<SearchResult[]>([]);
      stateService.activeDrawingSearches$ = activeDrawingSearches$;

      const match = {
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
      };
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
        matches: [match, match],
        rotations: [],
        styleId: '_styleId_',
        subSearches: [],
        totalCounted: 0,
        isAutomated: false,
      };

      createComponent();

      // no searches, should emit count 0
      {
        const result = await firstValueFrom(component.autoTakeoffSearchResultsCount$);
        expect(result).toEqual(0);
      }

      // for searches without the automatic boolean checked should emit count 0
      activeDrawingSearches$.next([searchResult] as SearchResult[]);
      {
        const result = await firstValueFrom(component.autoTakeoffSearchResultsCount$);
        expect(result).toEqual(0);
      }

      // for searches with the automatic boolean checked should emit count 2
      searchResult.isAutomated = true;
      activeDrawingSearches$.next([searchResult] as SearchResult[]);
      {
        const result = await firstValueFrom(component.autoTakeoffSearchResultsCount$);
        expect(result).toEqual(2);
      }
    });
  });

  describe('autoTakeoffReviewConfig$', () => {
    it('should emit feature snackbar config if all conditions are met', async () => {
      const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      autocountFacade.activeContext$ = activeContext$;
      annotationsFacade.annotationGroups$ = annotationGroups$;

      const featureSnackbarConfig: FeatureSnackbarConfig = {
        id: 'automateTakeoff',
        type: 'snack-feature',
        okBtnText: 'automateTakeoff.toast.reviewBtn',
        icon: 'stars',
        label: 'automateTakeoff.toast.label',
      };

      createComponent();

      // happy: automated found and drawing has no annotations
      activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
      annotationGroups$.next([] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toEqual(featureSnackbarConfig);
      }

      // automated found, but drawing has annotations
      activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
      annotationGroups$.next([{}] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toBeUndefined();
      }

      // drawing has no annotations, but automated not found either
      activeContext$.next({ type: AutocountContextType.None });
      annotationGroups$.next([] as AnnotationGroup[]);
      {
        const result = await firstValueFrom(component.autoTakeoffReviewConfig$);
        expect(result).toBeUndefined();
      }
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

      createComponent();
      component.onLinkedViewCancelled();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(null);
      expect(linkedViewService.resetTemporaryLinkedViews).toHaveBeenCalled();
    });

    it('should hide the linked view next snackbar', () => {
      createComponent().onLinkedViewCancelled();

      expect(drawingCanvasSnackbarService.toggleLinkedViewNext).toHaveBeenCalledWith(false);
    });
  });

  describe('created with defaults', () => {
    it('should not break if allActiveDrawings$ emits null', () => {
      stateService.allActiveDrawings$ = of(null);

      expect(createComponent()).toBeTruthy();
    });

    it('should set the selected estimate id on ngOnInit', () => {
      stateService.selectedEstimateId$ = of('Estimate123');

      createComponent();

      expect(component.selectedEstimateId).toEqual('Estimate123');
    });

    it('should set userName and userId from getDefaultUserSettings on ngOnInit', () => {
      stateService.userName$ = of('user-name');
      stateService.userId$ = of('user-id');
      createComponent();

      expect(component.userName).toEqual('user-name');
      expect(component.userId).toEqual('user-id');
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
      describe('handleAutoCountToolCancelled', () => {
        it('should cancel drawing primary search when autocount tool cancelled', () => {
          autocountFacade.activeContext$ = of({ type: AutocountContextType.DrawingPrimarySearch });
          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });

          createComponent();

          activeCanvasService.activeTool$.next({ source: undefined });

          expect(autocountFacade.closeContext).toHaveBeenCalled();
        });

        it('should cancel drawing secondary search when autocount tool cancelled', () => {
          autocountFacade.activeContext$ = of({
            type: AutocountContextType.DrawingSecondarySearch,
            secondarySearchArea: {} as SecondarySearchArea,
          });
          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });

          createComponent();

          activeCanvasService.activeTool$.next({ source: undefined });

          expect(autocountFacade.closeContext).toHaveBeenCalled();
        });

        it('should cancel auto count context when not drawing search even if autocount tool cancelled', () => {
          // This scenario should be possible if the tool was cancelled as a result of the drawing context being
          // closed. In this case we shouldn't close whatever context is active.

          autocountFacade.activeContext$ = of({ type: AutocountContextType.ListingResults });
          activeCanvasService.activeTool$.next({ source: toolsProvider.autoCountSearch.id });

          createComponent();

          activeCanvasService.activeTool$.next({ source: undefined });

          expect(autocountFacade.closeContext).not.toHaveBeenCalled();
        });
      });

      describe('handleAutoCountContextChange', () => {
        describe('on DrawingPrimarySearch', () => {
          it('should activate the autocount tool and primary search snackbar', () => {
            const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
            autocountFacade.activeContext$ = activeContext$;
            createComponent();
            spyOn(component.canvasComponent, 'processCommand');

            activeContext$.next({ type: AutocountContextType.DrawingPrimarySearch });

            expect(component.canvasComponent.processCommand).toHaveBeenCalledWith(toolsProvider.autoCountSearch);
            expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleAutoCountDraw, true);
            expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary, false);
          });
        });

        describe('on DrawingSecondarySearch', () => {
          it('should activate the autocount tool and primary search snackbar', () => {
            const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
            autocountFacade.activeContext$ = activeContext$;
            createComponent();
            spyOn(component.canvasComponent, 'processCommand');

            const secondarySearchArea = { searchId: 'test-search-id' } as SecondarySearchArea;
            activeContext$.next({ type: AutocountContextType.DrawingSecondarySearch, secondarySearchArea });

            expect(component.canvasComponent.processCommand).toHaveBeenCalledWith({
              ...toolsProvider.autoCountSearch,
              tool: { ...toolsProvider.autoCountSearch.tool, secondarySearchArea },
            });
            expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleAutoCountDraw, false);
            expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary, true);
          });
        });

        describe('on DefiningPrimarySearch', () => {
          it('should close tool and snackbar, and initialize the search popup', () => {
            const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
            autocountFacade.activeContext$ = activeContext$;
            createComponent();
            spyOn(component.canvasComponent, 'processCommand');
            spyOn(component.autoCountSearchPopupComponent, 'init');
            component.activeDrawing = { pngPath: 'test-png-path', rotation: 270 } as Drawing;

            const area = { source: 'test' } as PatternSearchArea;
            activeCanvasService.activeTool$.next({
              source: toolsProvider.autoCountSearch.id,
              name: TOOLS.patternSearch,
            });
            activeContext$.next({ type: AutocountContextType.DefiningPrimarySearch, area });

            // close tool
            expect(canvasManager.cancelRun).toHaveBeenCalled();
            expect(component.canvasComponent.processCommand).not.toHaveBeenCalled();

            // close snackbar
            expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleAutoCountDraw, false);
            expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary, false);

            // initialize popup
            expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith('test-png-path', area, 270);
          });
        });

        describe('on DefiningSecondarySearch', () => {
          it('should close tool and snackbar, and initialize the search popup', () => {
            const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
            autocountFacade.activeContext$ = activeContext$;
            createComponent();
            spyOn(component.canvasComponent, 'processCommand');
            spyOn(component.autoCountSearchPopupComponent, 'init');
            component.activeDrawing = { pngPath: 'test-png-path', rotation: 270 } as Drawing;

            const area = { source: 'test', secondarySearchArea: { searchId: 'test-search-id' } } as PatternSearchArea;
            activeCanvasService.activeTool$.next({
              source: toolsProvider.autoCountSearch.id,
              name: TOOLS.patternSearch,
            });
            activeContext$.next({ type: AutocountContextType.DefiningSecondarySearch, area });

            // close tool
            expect(canvasManager.cancelRun).toHaveBeenCalled();
            expect(component.canvasComponent.processCommand).not.toHaveBeenCalled();

            // close snackbar
            expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleAutoCountDraw, false);
            expectMostRecentCallToBe(drawingCanvasSnackbarService.toggleAutoCountDrawSecondary, false);

            // initialize popup
            expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith('test-png-path', area, 270);
          });
        });

        describe('on EditingSearch', () => {
          it('should initialize search edit popup', () => {
            const matches = [
              {
                height: 1,
                width: 2,
                centerX: 3,
                centerY: 4,
                confidence: 0.8,
              },
              {
                height: 10,
                width: 20,
                centerX: 30,
                centerY: 40,
                confidence: 0.95,
              },
            ] as Match[];
            const searchResult = {
              searchId: 'test-search-id',
              matches,
            } as SearchResult;
            const activeContext$ = new BehaviorSubject<AutocountContext>({ type: AutocountContextType.None });
            autocountFacade.activeContext$ = activeContext$;
            stateService.activeDrawingSearches$ = of([searchResult]);
            stateService.selectedSearchId$ = of('test-search-id');
            stateService.isCountedUpdated$ = of(true);
            activeCanvasService.loadedDrawingId$ = of('test-drawing-id');
            annotationsFacade.annotationGroups$ = of([]);
            createComponent();
            spyOn(component.canvasComponent, 'processCommand');
            spyOn(component.autoCountSearchPopupComponent, 'init');
            component.activeDrawing = { pngPath: 'test-png-path', rotation: 270 } as Drawing;

            activeContext$.next({ type: AutocountContextType.EditingSearch });

            expect(component.autoCountSearchPopupComponent.init).toHaveBeenCalledWith(
              'test-png-path',
              {
                patternHeight: 10,
                patternWidth: 20,
                patternX: 30,
                patternY: 40,
              },
              270,
              searchResult
            );
          });
        });
        describe('on NotifyingAutomatedFound', () => {
          it('should not cancel the active tool', () => {
            const activeContext$ = new BehaviorSubject<AutocountContext>({
              type: AutocountContextType.None,
            });
            autocountFacade.activeContext$ = activeContext$;
            createComponent();

            activeContext$.next({ type: AutocountContextType.NotifyingAutomatedFound });
            activeCanvasService.activeTool$.next({
              name: AnnotationGroupType.lengthTakeoff,
            });

            expect(canvasManager.cancelRun).not.toHaveBeenCalled();
          });
        });
      });

      describe('onPrimaryAutoCountSnackbarCancelled', () => {
        it('should resetActiveTool', () => {
          createComponent();

          component.onPrimaryAutoCountSnackbarCancelled();

          expect(canvasManager.resetActiveTool).toHaveBeenCalled();
        });
      });

      describe('onSecondaryAutoCountSnackbarCancelled', () => {
        it('should set context to review in grid', () => {
          autocountFacade.selectedSearch$ = of({ isAutomated: true } as SearchResult);
          createComponent();

          component.onSecondaryAutoCountSnackbarCancelled();

          expect(autocountFacade.reviewSymbolsInGrid).toHaveBeenCalled();
        });
      });

      describe('AutoCountSearchResult', () => {
        describe('onCloseAutoCountSearchResult', () => {
          it('should close the AutoCount context', () => {
            createComponent();

            component.onCloseAutoCountSearchResult();

            expect(autocountFacade.closeContext).toHaveBeenCalled();
          });
        });

        describe('onShowAutoCountSearchResult', () => {
          let searchResult: SearchResult;

          beforeEach(() => {
            searchResult = {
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
              isAutomated: false,
            };
          });

          it('should open search result dialog', () => {
            createComponent();
            spyOn(component.autoCountReviewInGridComponent, 'init');

            component.onShowAutoCountSearchResult({ searchId: searchResult.searchId });

            expect(autocountFacade.reviewSymbolsInGrid).toHaveBeenCalled();
          });

          it('should initialize search result dialog', () => {
            createComponent();
            spyOn(component.autoCountReviewInGridComponent, 'init');
            component.activeDrawing.rotation = 90;

            component.onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId: 'subSearchId' });

            expect(component.autoCountReviewInGridComponent.init).toHaveBeenCalledWith(
              searchResult.searchId,
              'subSearchId',
              90
            );
          });

          it('should reset active tool if not review on drawing is in progress', () => {
            createComponent();
            spyOn(component.autoCountReviewInGridComponent, 'init');
            autocountFacade.inReviewOnDrawing$ = of(false);

            component.onShowAutoCountSearchResult(searchResult);

            expect(canvasManager.resetActiveTool).toHaveBeenCalled();
          });

          it('should setSelectedSearchId as subSearchId when it is defined', () => {
            const subSearchId = '_subSearchId_';

            createComponent().onShowAutoCountSearchResult({ searchId: searchResult.searchId, subSearchId });

            expect(stateService.setSelectedSearchId).toHaveBeenCalledWith(subSearchId);
          });
        });
      });

      describe('onCloseAutoCountSearchPattern', () => {
        it('should close the AutoCount context', () => {
          createComponent().onCloseAutoCountSearchPattern();

          expect(autocountFacade.closeContext).toHaveBeenCalled();
        });
      });

      describe('patternSearchAreaCallBack', () => {
        it('should define PRIMARY search if a secondary search area is NOT included', () => {
          createComponent();

          const area: PatternSearchArea = {
            patternHeight: 5,
            patternWidth: 6,
            patternX: 7,
            patternY: 8,
            source: toolsProvider.autoCountSearch.id,
          };
          component.onNotifyUser({
            name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
            data: area,
          } as CanvasCallback);

          expect(autocountFacade.definePrimarySearch).toHaveBeenCalledWith(area);
        });

        it('should define SECONDARY search if a secondary search area IS included', () => {
          createComponent();

          const area: PatternSearchArea = {
            patternHeight: 5,
            patternWidth: 6,
            patternX: 7,
            patternY: 8,
            secondarySearchArea: { searchId: 'test-search-id' } as SecondarySearchArea,
            source: toolsProvider.autoCountSearch.id,
          };
          component.onNotifyUser({
            name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
            data: area,
          } as CanvasCallback);

          expect(autocountFacade.defineSecondarySearch).toHaveBeenCalledWith(area);
        });
      });

      describe('onShowRepeatSearch()', () => {
        it('should define repeat search and reset active tool', () => {
          createComponent();

          component.onShowRepeatSearch();

          expect(canvasManager.resetActiveTool).toHaveBeenCalled();
          expect(autocountFacade.defineRepeatSearch).toHaveBeenCalled();
        });
      });

      describe('onCloseAutoCountRepeatSearch()', () => {
        it('should should close the AutoCount context', () => {
          createComponent();

          component.onCloseAutoCountRepeatSearch();

          expect(autocountFacade.closeContext).toHaveBeenCalled();
        });
      });

      describe('onAutocountSearchPopupShown', () => {
        it('should select name input in popup component', () => {
          createComponent();
          const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
            .componentInstance as DxPopupComponent;
          spyOn(component.autoCountSearchPopupComponent, 'selectNameInput');

          popup.onShown.emit();

          expect(component.autoCountSearchPopupComponent.selectNameInput).toHaveBeenCalled();
        });
      });

      describe('onAutoCountPanelCancelled', () => {
        it('should close the AutoCount context', () => {
          createComponent();

          component.onAutoCountPanelCancelled();

          expect(autocountFacade.closeContext).toHaveBeenCalled();
        });
      });

      describe('drawAutocountSearch', () => {
        it('should draw primary search if not given a secondary area', () => {
          createComponent().drawAutocountSearch();

          expect(autocountFacade.drawPrimarySearch).toHaveBeenCalled();
        });

        it('should draw secondary search if given a secondary area', () => {
          const area = { searchId: 'test-search-id' } as SecondarySearchArea;

          createComponent().drawAutocountSearch(area);

          expect(autocountFacade.drawSecondarySearch).toHaveBeenCalledWith(area);
        });
      });
    });

    it('should set the currentScale when currentDrawingScale$ emits a value on ngOnInit', () => {
      stateService.currentDrawingScale$ = of(<any>{ id: 'test-scale-1' });
      createComponent();
      expect(component.currentScale).toEqual({ id: 'test-scale-1' });
    });
  });

  describe('setCanRotate', () => {
    [
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        activeDrawingMatrix: null,
        expectedResult: true,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: true,
        annotationFiltersInUse: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        activeDrawingMatrix: null,
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: true,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
      {
        hasVisibleAnnotations: false,
        annotationFiltersInUse: false,
        activeDrawingMatrix: {},
        expectedResult: false,
      },
    ].forEach((testCase) => {
      it(`should set canRotate to ${testCase.expectedResult} if hasVisibleAnnotations is ${
        testCase.hasVisibleAnnotations
      }
          and annotationFiltersInUse is ${testCase.annotationFiltersInUse}
          and the active Drawing ${testCase.activeDrawingMatrix ? 'has ' : 'does not have'} a transform matrix`, () => {
        createComponent();
        component.canRotate = !testCase.expectedResult;
        spyOnProperty(component, 'hasVisibleAnnotations', 'get').and.returnValue(testCase.hasVisibleAnnotations);
        component.annotationFiltersInUse = testCase.annotationFiltersInUse;
        component.activeDrawing = <any>{ transformMatrix: testCase.activeDrawingMatrix };

        component.setCanRotate();

        component.setCanRotate();

        expect(component.canRotate).toBe(testCase.expectedResult);
      });
    });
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

      spyOn(component, 'streamActiveCanvasCommand');

      component.ngOnInit();
      fixture.detectChanges();

      expect(component.streamActiveCanvasCommand).toHaveBeenCalled(); //TODO: assert what streamActiveCanvasCommand does
    });

    it('streamActiveCanvasCommand emit should set the activeCommand on the component when executeImmediately', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: true };
      (component as any).activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.activeCommand).toEqual(dummyCanvasCommand);
    }));

    it('streamActiveCanvasCommand emit should NOT set the activeCommand on the component when NOT executeImmediately', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{ id: 'test-command-id', commandArgs: {}, executeImmediately: false };
      (component as any).activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.activeCommand).toEqual(null);
    }));

    it('streamActiveCanvasCommand emit should call cancelMerge if the commands category is annotations', fakeAsync(() => {
      createComponent();
      const dummyCanvasCommand = <CanvasCommand>{
        id: 'test-command-id',
        commandArgs: {},
        executeImmediately: false,
        category: TOOL_CATEGORY.annotations,
      };
      (component as any).activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;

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
      (component as any).activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;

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
      (component as any).activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;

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
      (component as any).activeCommand$ = of(dummyCanvasCommand);

      component.activeCommand = null;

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
        it('should open the drawing compare slider panel if command is canvasDrawingCompare', () => {
          spyOn(component, 'showDrawingCompareDrawingListDialog');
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
        const autoRenameApi = TestBed.inject(AutoRenameApi);
        spyOn(autoRenameApi, 'cancelAutoRename');
        const renameCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.renameCurrentDrawing,
        };

        component.onToolSelected(renameCanvasCommand);

        expect(autoRenameApi.cancelAutoRename).toHaveBeenCalled();
      });

      describe('manualRenameCurrentDrawing Command', () => {
        beforeEach(fakeAsync(() => {
          const renameCanvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.manualRenameCurrentDrawing,
          };
          component.renameDrawingComponent = {
            selectInputText: () => {},
          } as RenameDrawingComponent;
          spyOn(component.renameDrawingComponent, 'selectInputText');

          (sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm as jasmine.Spy).calls?.reset();
          component.onToolSelected(renameCanvasCommand);
          tick(550);
        }));

        it(`should call toggleRenameCurrentDrawingWindow`, () => {
          expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledWith(true);
        });

        it(`should show manual rename drawing popup`, () => {
          expect(component.showManualRenameDrawing).toBeTruthy();
        });

        it(`should select drawing name input text`, () => {
          expect(component.renameDrawingComponent.selectInputText).toHaveBeenCalled();
        });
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

          expect(toastService.error).toHaveBeenCalledWith('drawings.drawingExportError');
        }));
      });

      it(`should call getMeasurementReportData when the command is measurementSummary`, () => {
        const estimate: Estimate = <any>{
          id: 'estId1',
          name: 'Floor 1 estimate',
        };

        stateService.selectedEstimate$ = of(estimate);
        stateService.selectedEstimateId$ = of(estimate.id);
        stateService.allActiveDrawings$ = of(<any>[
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
          measurementSystem: MeasurementSystem.MetricScale,
        };

        stateService.selectedEstimate$ = of(estimate);
        component.selectedEstimateName = null;
        component.ngOnInit();
        fixture.detectChanges();
        expect(component.selectedEstimateName).toEqual('estimateName');
        expect(component.knownLength.uom.isMetric).toEqual(true);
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

      describe('autoCountSearch tool', () => {
        it('should draw primary search if tool is not already active', () => {
          spyOnProperty(activeCanvasService, 'activeTool', 'get').and.returnValue(undefined);

          createComponent().onToolSelected(toolsProvider.autoCountSearch);

          expect(autocountFacade.drawPrimarySearch).toHaveBeenCalled();
        });

        it('should close the autocount context if tool is already active', () => {
          spyOnProperty(activeCanvasService, 'activeTool', 'get').and.returnValue(toolsProvider.autoCountSearch.tool);

          createComponent().onToolSelected(toolsProvider.autoCountSearch);

          expect(autocountFacade.closeContext).toHaveBeenCalled();
        });
      });

      it('should set isOpenAddImage = true when the command is addImage', () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.addImage,
        };

        createComponent();
        component.onToolSelected(dummyCanvasCommand);

        expect(component.isOpenAddImage).toBe(true);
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
      it('should call cancelSplit operation when you choose a different annotation tool', () => {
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
      it('should call cancelMerge operation when you choose a different annotation tool', () => {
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

    describe('showDrawingCompareDrawingListDialog()', () => {
      it('should update the list of drawings with correct values for hasAnnotations', () => {
        createComponent();
        component.selectedEstimateId = 'est1';
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(false);
        spyOn(drawingsFacade, 'getDrawingsWithAnnotations');

        component.showDrawingCompareDrawingListDialog();

        expect(drawingsFacade.getDrawingsWithAnnotations).toHaveBeenCalledWith('est1');
      });

      it('should open the popup and close the drawing compare slider panel if open', () => {
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(true);
        drawingsFacade.allActiveDrawings$ = <any>of([
          { id: 'a1', isDigitalDrawing: true },
          { id: 'b2', isDigitalDrawing: true },
          { id: 'c3', isDigitalDrawing: true },
        ]);
        createComponent();
        component.selectedEstimateId = 'est1';
        component.activeDrawing.id = 'a1';
        component.isDrawingCompareListDialogVisible = false;
        component.isDrawingComparePanelOpen = true;

        component.showDrawingCompareDrawingListDialog();
        fixture.detectChanges();

        expect(component.isDrawingCompareListDialogVisible).toBe(true);
        expect(component.isDrawingComparePanelOpen).toBe(false);
        expect(component.isDrawingComparePanelOpen).toBe(false);
      });

      it('should NOT open the popup if fetching drawings with annotations fails', () => {
        drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = of(false);
        drawingsFacade.allActiveDrawings$ = <any>of([
          { id: 'a1', isDigitalDrawing: true },
          { id: 'b2', isDigitalDrawing: true },
          { id: 'c3', isDigitalDrawing: true },
        ]);
        createComponent();
        component.selectedEstimateId = 'est1';
        component.activeDrawing.id = 'a1';
        component.isDrawingCompareListDialogVisible = false;
        component.isDrawingComparePanelOpen = false;

        component.showDrawingCompareDrawingListDialog();
        fixture.detectChanges();

        expect(component.isDrawingCompareListDialogVisible).toBe(false);
        expect(component.isDrawingComparePanelOpen).toBe(false);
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
        expect(paneElement.componentInstance.titleText).toEqual('sharedAnnotations.drawings.calibrate.title');
      });

      it('should set pane title for workspace calibration if pending', () => {
        component.pendingWorkspaceCalibration = {} as SaveWorkspaceCallbackData;

        component.startCalibration();
        fixture.detectChanges();

        const paneElement = fixture.debugElement.query(By.directive(CalibrateDrawingPaneComponent));
        expect(paneElement.componentInstance.titleText).toEqual('sharedAnnotations.drawings.calibrate.titleWorkspace');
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
      it('should call canvasManager.setCalibrateKnownLength with knownValue', () => {
        component.onCalibrateInputChanged(123);

        expect(component.knownLength.value).toEqual(123);
        expect(canvasManager.setCalibrateKnownLength).toHaveBeenCalledWith(component.knownLength);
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
      it('should update the current annotation group', () => {
        stateService.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
        stateService.selectedEstimateId$ = of('test-estimate-id');
        estimatesFacade.selectedSubJob$ = of({ id: 'test-sub-job-id' } as SubJob);
        createComponent();

        const annotations = [
          { id: '123', type: 'circle' },
          { id: '456', type: 'circle' },
        ] as Annotation[];
        const annotationGroup = {
          id: 'test-group-id',
          annotations: [...annotations],
        } as AnnotationGroup;

        (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue(annotationGroup);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
          data: { currentRun: [...annotations] },
        } as CanvasCallback);

        expect(annotationSerializer.getAnnotationObjectsAsAnnotationGroup).toHaveBeenCalledWith(
          annotations as any,
          'test-drawing-id',
          'test-estimate-id',
          'test-sub-job-id'
        );
        expect(annotationsFacade.setCurrentAnnotationGroup).toHaveBeenCalledWith(annotationGroup);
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
        (component as any).isMultiPageRunInProgress$ = of(false);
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

          expect(toastService.warning).toHaveBeenCalledWith('sharedAnnotations.multiPageRun.toast.deleteWarning');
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
          expect(toastService.warning).toHaveBeenCalledWith('cannotDeleteTakeoffToast');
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
      it('should set selected annotations', () => {
        const data: ObjectsSelectedCallbackData = {
          selectedAnnotationIds: ['id-1', 'id-2'],
          isExternal: false,
        };
        const callback = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data,
        } as CanvasCallback;

        createComponent().onNotifyUser(callback);

        expect(annotationsFacade.setSelectedAnnotations).toHaveBeenCalledOnceWith(['id-1', 'id-2'], data.isExternal);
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
      it('should toggle toggle listing AutoCount results', () => {
        createComponent();

        const event = { name: CANVAS_CALLBACK_NAME.toggleAutoCountResultsCallback } as CanvasCallback;
        component.onNotifyUser(event);

        expect(autocountFacade.toggleListingResults).toHaveBeenCalled();
      });
    });

    describe('toggleDebugTools', () => {
      it('if previously closed, should set the debug panel open and reset the other left canvas panels', fakeAsync(() => {
        createComponent();
        component.isDebugToolsPanelOpen = false;

        const event = { name: CANVAS_CALLBACK_NAME.toggleDebugToolsCallback } as CanvasCallback;
        component.onNotifyUser(event);
        flush();

        expect(component.showFiltersPanel).toBe(false);
        expect(component.showViewsPanel).toBe(false);
        expect(component.showDrawingsPanel).toBe(false);
        expect(component.isDebugToolsPanelOpen).toBe(true);
        expect(component.leftCanvasPanelTitleText).toBeTruthy();
      }));

      it('if previously open, should set the debug panel closed and reset the other left canvas panels', fakeAsync(() => {
        createComponent();
        component.isDebugToolsPanelOpen = true;

        const event = { name: CANVAS_CALLBACK_NAME.toggleDebugToolsCallback } as CanvasCallback;
        component.onNotifyUser(event);
        flush();

        expect(component.showFiltersPanel).toBe(false);
        expect(component.showViewsPanel).toBe(false);
        expect(component.showDrawingsPanel).toBe(false);
        expect(component.isDebugToolsPanelOpen).toBe(false);
        expect(component.leftCanvasPanelTitleText).toBe(undefined);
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
        spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(true);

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
        spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(true);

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
        spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(true);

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
        spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(true);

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
    it('should call canvasManager.setElevation with specified parameters', () => {
      const elevation = 10;

      createComponent().setElevation(elevation);

      expect(canvasManager.setElevation).toHaveBeenCalledWith(elevation);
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
        const data = { objects: mockCanvasObjects, options: { runEnded: false, isNew: true } } as QuantityEventData;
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

    it(`should emit CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack`, () => {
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
      options.saveLinkedAnnotationGroupsCallBack([annotationGroupSaveObject]);

      const event = {
        name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack,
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

  describe('drawResults$ in ngOnInit', () => {
    it('should draw results', () => {
      const drawResultsS = new Subject<any>();
      autocountFacade.drawResults$ = drawResultsS.asObservable();

      createComponent();
      drawResultsS.next({ resultsToDraw: { searchId: 'searchId' } as ResultsToDraw });

      expect(canvasManager.drawSearchResults).toHaveBeenCalledWith({ searchId: 'searchId' } as ResultsToDraw);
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
      autocountFacade.inReviewOnDrawing$ = of(false);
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
      autocountFacade.inReviewOnDrawing$ = of(false);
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

    it('should do nothing if review on drawing mode is active', () => {
      autocountFacade.inReviewOnDrawing$ = of(true);
      const mockObject = <any>{ groupType: 'shapeName', groupId: 'a1', id: 'foo42', takeoffId: 'abc123' };
      const mockObject2 = { ...mockObject, id: 'foo43' };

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
      const checkSpy = spyOn(component, 'checkFiltersInUse');
      const canRotateSpy = spyOn(component, 'setCanRotate');
      spyOn(component, 'cancelMerge');
      spyOn(component, 'cancelSplit');
      component.drawingChanged = true;

      const annotationFilterState = new AnnotationFilterState();
      annotationFiltersService.baseFilters$ = of(annotationFilterState);
      component.ngOnInit(); // TODO: test without re-initializing

      expect(filterSpy).not.toHaveBeenCalled();
      expect(checkSpy).not.toHaveBeenCalled();
      expect(component.activeAnnotations).toEqual(null);
      expect(component.annotationFiltersInUse).toBe(false);
      expect(component.cancelMerge).not.toHaveBeenCalled();
      expect(component.cancelSplit).not.toHaveBeenCalled();
      expect(canRotateSpy).not.toHaveBeenCalled();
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
    it('if opening, should set the filter panel open and reset the other left canvas panels', () => {
      createComponent();
      spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.showViewsPanel = true;
      component.showDrawingsPanel = true;
      component.showFiltersPanel = false;
      component.leftCanvasPanelTitleText = '';

      component.onFilterSelected(true);

      expect(component.showViewsPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.showFiltersPanel).toBe(true);
      expect(component.leftCanvasPanelTitleText).toBe('sharedAnnotations.filters.annotationFilters');
      expect(component.drawingViewToolbarComponent.deselectFiltersAndViews).not.toHaveBeenCalled();
    });

    it('if closing, should reset all left canvas panels and the navigation toolbar', () => {
      createComponent();
      spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.showViewsPanel = false;
      component.showDrawingsPanel = false;
      component.showFiltersPanel = true;
      component.leftCanvasPanelTitleText = 'Filters';

      component.onFilterSelected(false);

      expect(component.showViewsPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.showFiltersPanel).toBe(false);
      expect(component.leftCanvasPanelTitleText).toBe(undefined);
      expect(component.drawingViewToolbarComponent.deselectFiltersAndViews).toHaveBeenCalled();
    });
  });

  describe('onViewsSelected', () => {
    it('if opening, should set the views panel open and reset the other left canvas panels', () => {
      createComponent();
      spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.showViewsPanel = false;
      component.showFiltersPanel = true;
      component.showDrawingsPanel = true;
      component.leftCanvasPanelTitleText = '';

      component.onViewsSelected(true);

      expect(component.showViewsPanel).toBe(true);
      expect(component.showFiltersPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.leftCanvasPanelTitleText).toBe('sharedAnnotations.views.views');
      expect(component.drawingViewToolbarComponent.deselectFiltersAndViews).not.toHaveBeenCalled();
    });

    it('if closing, should reset all left canvas panels and the navigation toolbar', () => {
      createComponent();
      spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.showViewsPanel = true;
      component.showDrawingsPanel = false;
      component.showFiltersPanel = false;
      component.leftCanvasPanelTitleText = 'Views';

      component.onViewsSelected(false);

      expect(component.showViewsPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.showFiltersPanel).toBe(false);
      expect(component.leftCanvasPanelTitleText).toBe(undefined);
      expect(component.drawingViewToolbarComponent.deselectFiltersAndViews).toHaveBeenCalled();
    });
  });

  describe('onDrawingsSelected', () => {
    it('if opening, should set the drawing panel open and reset the other left canvas panels', () => {
      createComponent();
      spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.showViewsPanel = true;
      component.showFiltersPanel = true;
      component.showDrawingsPanel = false;
      component.leftCanvasPanelTitleText = '';

      component.onDrawingsSelected(true);

      expect(component.showViewsPanel).toBe(false);
      expect(component.showFiltersPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(true);
      expect(component.leftCanvasPanelTitleText).toBe('sharedAnnotations.drawingsPanel.drawings');
      expect(component.drawingViewToolbarComponent.deselectFiltersAndViews).not.toHaveBeenCalled();
    });

    it('if closing, should reset all left canvas panels and the navigation toolbar', () => {
      createComponent();
      spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.showViewsPanel = false;
      component.showDrawingsPanel = true;
      component.showFiltersPanel = false;
      component.leftCanvasPanelTitleText = 'Drawings';

      component.onDrawingsSelected(false);

      expect(component.showViewsPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.showFiltersPanel).toBe(false);
      expect(component.leftCanvasPanelTitleText).toBe(undefined);
      expect(component.drawingViewToolbarComponent.deselectFiltersAndViews).toHaveBeenCalled();
    });
  });

  describe('closeLeftCanvasPanel', () => {
    it('should reset left canvas panel and navigation toolbar values', () => {
      createComponent();
      spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.showFiltersPanel = true;
      component.showViewsPanel = true;
      component.showDrawingsPanel = true;
      component.isDebugToolsPanelOpen = true;
      component.leftCanvasPanelTitleText = 'Test';

      component.closeLeftCanvasPanel();

      expect(component.showFiltersPanel).toBe(false);
      expect(component.showViewsPanel).toBe(false);
      expect(component.showDrawingsPanel).toBe(false);
      expect(component.isDebugToolsPanelOpen).toBe(false);
      expect(component.leftCanvasPanelTitleText).toBe(undefined);
      expect(component.drawingViewToolbarComponent.deselectFiltersAndViews).toHaveBeenCalled();
    });
  });

  describe('closeLeftCanvasPanel', () => {
    it(`should set isLeftCanvasPanelOpen to false and
    deselect both the view and filters icon on the drawing toolbar`, () => {
      createComponent();
      const deselectSpy = spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
      component.leftCanvasPanelTitleText = 'something';

      component.closeLeftCanvasPanel();

      expect(deselectSpy).toHaveBeenCalled();
      expect(component.leftCanvasPanelTitleText).toBe(undefined);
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

      createComponent();
      spyOn(component.mainToolbar, 'openScaleSelector');

      component.onSelectedDrawingChanged(selectedDrawing);
      flush();

      expect(stateService.selectDrawing).toHaveBeenCalled();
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

    it('should not cancel run if a linkedView run is in progress', () => {
      spyOn(linkedViewService, 'isLinkingInProgress').and.returnValue(true);
      createComponent();

      component.onSelectedDrawingChanged({});

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });

    it('should dispatch cancelRun when drawing is changed and MultiPageRunInProgress is not active', () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'some-id' });
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawing-id',
        scale: { id: 'test-1' },
      } as Drawing);
      stateService.selectedDrawing$ = selectedDrawingSubject.asObservable();

      spyOnProperty(activeCanvasService, 'isMultiPageRunInProgress', 'get').and.returnValue(false);
      spyOnProperty(activeCanvasService, 'currentMultiPageRunInfo', 'get').and.returnValue(<any>{
        revisionId: 'some-id',
      });

      createComponent();

      spyOn(component, 'processCommand');

      fixture.detectChanges();
      selectedDrawingSubject.next({ id: 'new-drawing-id' } as Drawing);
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

    describe('drawing changed', () => {
      it('should call closeLeftCanvasPanel for physical drawings if filter and views panel is open', () => {
        createComponent();
        spyOn(component, 'closeLeftCanvasPanel');
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();
        component.leftCanvasPanelTitleText = 'Test';

        component.ngOnInit(); // TODO: test without re-initializing
        fixture.detectChanges();

        activeDrawingState.next({ id: 'drawing-id', isDigitalDrawing: false, name: 'physical-drawing' } as Drawing);

        expect(component.closeLeftCanvasPanel).toHaveBeenCalled();
      });

      it('should not call closeLeftCanvasPanel for digital drawings', () => {
        createComponent();
        spyOn(component, 'closeLeftCanvasPanel');
        const activeDrawingState = new ReplaySubject<Drawing>(1);
        stateService.selectedDrawing$ = activeDrawingState.asObservable();
        component.leftCanvasPanelTitleText = 'Test';

        component.ngOnInit(); // TODO: test without re-initializing
        fixture.detectChanges();

        activeDrawingState.next({ id: 'drawing-id', isDigitalDrawing: true, name: 'digital-drawing' } as Drawing);

        expect(component.closeLeftCanvasPanel).not.toHaveBeenCalled();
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
    [
      {
        input: 'autoCountReviewInGridPopup',
        autoCountContextType: AutocountContextType.DefiningPrimarySearch,
        result: '0px 16px',
      },
      {
        input: 'autoCountRepeatSearchPopup',
        autoCountContextType: AutocountContextType.DefiningRepeatSearch,
        result: '0px 16px',
      },
      {
        input: 'autoCountSearchPatternPopup',
        autoCountContextType: AutocountContextType.ReviewingInGrid,
        result: '0px',
      },
    ].forEach((testCase) => {
      it(`should set padding for dx-popup with id="${testCase.input}"`, () => {
        autocountFacade.activeContext$ = of({ type: testCase.autoCountContextType } as AutocountContext);

        createComponent();

        const popup = fixture.debugElement.query(By.css('#' + testCase.input)).componentInstance as DxPopupComponent;
        const parentElement = document.createElement('div');
        const contentElement = document.createElement('div');
        parentElement.appendChild(contentElement);

        const args = {
          component: { _$content: [{ style: {} }], content: () => contentElement },
          element: { id: testCase.input },
        };

        popup.onContentReady.emit(args);

        expect(contentElement.style.padding).toEqual(testCase.result);
      });
    });

    it('it should set the overflow visible for the container of the dx-popup with id = autoCountSearchPatternPopup', () => {
      createComponent();
      const popup = fixture.debugElement.query(By.css('#autoCountSearchPatternPopup'))
        .componentInstance as DxPopupComponent;

      const parentElement = document.createElement('div');
      parentElement.classList.add('dx-popup-normal');
      parentElement.style.overflow = undefined;

      const contentElement = document.createElement('div');
      parentElement.appendChild(contentElement);

      const args = {
        component: { _$content: [{ style: {} }], content: () => contentElement },
        element: { id: 'autoCountSearchPatternPopup' },
      };

      popup.onContentReady.emit(args);

      expect(contentElement.parentElement.style.overflow).toEqual('visible');
      expect(contentElement.parentElement.classList.contains('dx-popup-normal')).toEqual(false);
      expect(contentElement.style.padding).toEqual('0px');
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
        element: { id: 'autoCountReviewInGridPopup' },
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
        element: { id: 'autoCountReviewInGridPopup' },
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
        data: {
          objects: mockObject,
          options: { runEnded: false, isNew: false },
          groupCount: <any>{ countedLength: 12, countedCount: 0 },
        },
      };
      (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue({
        annotations: [],
      } as AnnotationGroup);

      createComponent();
      const toggleQuantityPopupSpy = spyOn<any>(component, 'toggleQuantityPopup').and.callThrough();

      component.quantityEventData = fakeEvent.data;
      component.annotationGroups = [];
      component.activeDrawing.id = 'a1';
      component.onQuantitySubmitted(6);

      expect(toggleQuantityPopupSpy).toHaveBeenCalled();

      tick();
      expect(canvasCallbackHandler.saveAnnotationObjects).toHaveBeenCalledWith(
        mockObject,
        <any>{ countedLength: 6, countedCount: 0 },
        fakeEvent.data.options,
        jasmine.any(Object),
        'a1'
      );
    }));
  });

  describe('onQuantityCanceled()', () => {
    it('should call annotationsFacade.loadAnnotationsForDrawing twice on call for onQuantityCanceled', () => {
      createComponent();
      component.activeDrawing.id = 'a1';
      component.isIsoQuantityHandled = false;
      component.onQuantityCanceled();

      expect(annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).toHaveBeenCalledWith('a1');
      //gets called once on reset and once on loadAnnotationsForDrawing
      expect(annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).toHaveBeenCalledTimes(2);
    });

    it('should call annotationsFacade.loadAnnotationsForDrawing after onQuantitySubmitted only once', fakeAsync(() => {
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
        data: {
          objects: mockObject,
          options: { runEnded: false, isNew: false },
          groupCount: <any>{ countedLength: 12, countedCount: 0 },
        },
      };
      (annotationSerializer.getAnnotationObjectsAsAnnotationGroup as jasmine.Spy).and.returnValue({
        annotations: [],
      } as AnnotationGroup);
      createComponent();
      component.quantityEventData = fakeEvent.data;
      component.isIsoQuantityHandled = true;
      component.annotationGroups = [];

      component.onQuantitySubmitted(6);
      component.onQuantityCanceled();
      flush();
      //gets called at least once on reset
      expect(annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).toHaveBeenCalledTimes(1);
    }));

    it('should call annotationsFacade.loadAnnotationsForDrawing after onDataChanged', () => {
      const takeoffId = null;
      const mockObject = <any>{ groupType: 'connectedLine', groupId: 'id1', id: 'foo42', takeoffId };
      const mockCanvasObjects = [mockObject, { ...mockObject, id: 'foo43' }];
      const fakeEvent = {
        action: 'save',
        data: {
          objects: mockCanvasObjects,
          options: { runEnded: false, isNew: true },
          groupCount: <any>{ countedLength: 12, countedCount: 0 },
        },
      };

      createComponent();
      component.isIsometric = true;
      component.annotationGroups = <any>[{ id: '1' }];
      component.quantityEventData = fakeEvent.data;
      component.activeDrawing.id = 'a1';

      component.isIsoQuantityHandled = false;
      component.onQuantityCanceled();

      expect(annotationsFacade.loadAnnotationsForDrawing as jasmine.Spy).toHaveBeenCalledWith('a1');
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
      component.onToolSelected({
        command: COMMAND.renameCurrentDrawing,
        state: false,
      } as CanvasCommand);
      expect(component.showRenameMenu).toBeTrue();
    });

    it('should hide the rename menu when the rename toolbar item is de-selected and auto-rename is enabled', () => {
      createComponent();

      component.onToolSelected({
        command: COMMAND.renameCurrentDrawing,
        state: true, // state when deselected
      } as CanvasCommand);

      expect(component.showRenameMenu).toBeFalse();
    });

    it('should NOT show rename menu when the rename toolbar item is selected and auto-rename is disabled ', () => {
      createComponent();

      component.onToolSelected({ command: COMMAND.renameCurrentDrawing, state: true } as CanvasCommand);

      expect(component.showRenameMenu).toBeFalse();
    });

    it('should hide the rename dialog when the rename toolbar item is deselected and auto-rename is disabled', () => {
      createComponent();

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
      activeCanvasService.isMultiPageRunInProgress$ = of(false);
      activeCanvasService.currentMultiPageRunInfo$ = EMPTY;

      createComponent();

      (component as any).isMultiPageRunInProgress$ = of(false);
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
      drawingsFacade.allActiveDrawings$ = <any>of([{ id: 'drawingId', name: 'drawing name' }]);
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
      drawingsFacade.allActiveDrawings$ = of([{ id: 'drawingId', name: 'drawing name' }]) as any;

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

    it('should call sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds on init when takeoffIdToSelect has value', () => {
      fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.takeoffIdToSelect = new BehaviorSubject('3');
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['3']);
    });

    [undefined, null].forEach((takeoffId) => {
      it('should not call sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds on init when takeoffIdToSelect has no value', () => {
        fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.takeoffIdToSelect = new BehaviorSubject(takeoffId);
        fixture.detectChanges();

        expect(sharedGraphicalTakeoffFacade.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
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
    it('should set currentDrawingOverlay to null and call SavedOverlaysService', () => {
      const overlaysService = TestBed.inject(SavedOverlaysService);
      spyOn(overlaysService, 'closeOverlayClicked');
      createComponent();
      component.currentDrawingOverlay = <any>{ id: 'test' };

      component.onCloseCurrentOverlay();

      expect(component.currentDrawingOverlay).toBeNull();
      expect(overlaysService.closeOverlayClicked).toHaveBeenCalled();
    });
  });

  describe('Custom Symbol Points', () => {
    describe('patternSearchAreaCallBack', () => {
      it('should define custom symbol point with pdf path if supported', () => {
        createComponent();
        component.activeDrawing.pngPath = 'test-png-path';
        component.activeDrawing.pdfPath = 'test-pdf-path';
        component.activeDrawing.rotation = 0; // supported
        component.activeDrawing.transformMatrix = undefined; // supported

        const area: PatternSearchArea = {
          patternHeight: 5,
          patternWidth: 6,
          patternX: 7,
          patternY: 8,
          source: toolsProvider.customSymbolPoint.id,
        };
        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
          data: area,
        } as CanvasCallback);

        expect(symbolPointsFacade.activeContext()).toEqual({
          type: SymbolPointContextType.defining,
          area,
          sourcePngUrl: 'test-png-path',
          sourcePdfUrl: 'test-pdf-path',
        });
      });

      it('should define custom symbol point with pdf path if rotation is not supported', () => {
        createComponent();
        component.activeDrawing.pngPath = 'test-png-path';
        component.activeDrawing.pdfPath = 'test-pdf-path';
        component.activeDrawing.rotation = 90; // NOT supported
        component.activeDrawing.transformMatrix = undefined; // supported

        const area: PatternSearchArea = {
          patternHeight: 5,
          patternWidth: 6,
          patternX: 7,
          patternY: 8,
          source: toolsProvider.customSymbolPoint.id,
        };
        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
          data: area,
        } as CanvasCallback);

        expect(symbolPointsFacade.activeContext()).toEqual({
          type: SymbolPointContextType.defining,
          area,
          sourcePngUrl: 'test-png-path',
          sourcePdfUrl: undefined,
        });
      });

      it('should define custom symbol point with pdf path if rotation is not supported', () => {
        createComponent();
        component.activeDrawing.pngPath = 'test-png-path';
        component.activeDrawing.pdfPath = 'test-pdf-path';
        component.activeDrawing.rotation = 0; // supported
        component.activeDrawing.transformMatrix = { a: 123, b: 0, c: 0, d: 123, tx: 456, ty: 789 }; // NOT supported

        const area: PatternSearchArea = {
          patternHeight: 5,
          patternWidth: 6,
          patternX: 7,
          patternY: 8,
          source: toolsProvider.customSymbolPoint.id,
        };
        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
          data: area,
        } as CanvasCallback);

        expect(symbolPointsFacade.activeContext()).toEqual({
          type: SymbolPointContextType.defining,
          area,
          sourcePngUrl: 'test-png-path',
          sourcePdfUrl: undefined,
        });
      });

      it('should define custom symbol point with png path if pdf path is missing', () => {
        createComponent();
        component.activeDrawing.pngPath = 'test-png-path';
        component.activeDrawing.pdfPath = undefined;
        component.activeDrawing.rotation = 0; // supported
        component.activeDrawing.transformMatrix = undefined; // supported

        const area: PatternSearchArea = {
          patternHeight: 5,
          patternWidth: 6,
          patternX: 7,
          patternY: 8,
          source: toolsProvider.customSymbolPoint.id,
        };
        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
          data: area,
        } as CanvasCallback);

        expect(symbolPointsFacade.activeContext()).toEqual({
          type: SymbolPointContextType.defining,
          area,
          sourcePngUrl: 'test-png-path',
          sourcePdfUrl: undefined,
        });
      });

      it('should NOT define custom symbol point with png path is missing', () => {
        createComponent();
        component.activeDrawing.imagePath = 'test-svg-path';
        component.activeDrawing.pngPath = undefined;
        component.activeDrawing.rotation = 0; // supported
        component.activeDrawing.transformMatrix = undefined; // supported

        const area: PatternSearchArea = {
          patternHeight: 5,
          patternWidth: 6,
          patternX: 7,
          patternY: 8,
          source: toolsProvider.customSymbolPoint.id,
        };
        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.patternSearchAreaCallBack,
          data: area,
        } as CanvasCallback);

        expect(symbolPointsFacade.activeContext().type).not.toEqual(SymbolPointContextType.defining);
      });
    });

    describe('onManageSymbolPointsCancelled', () => {
      it('should reset context', () => {
        createComponent();
        symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.drawing });

        component.onManageSymbolPointsCancelled();

        expect(symbolPointsFacade.activeContext().type).toEqual(SymbolPointContextType.none);
      });
    });

    describe('handleSymbolPointToolCancelled', () => {
      it('should reset drawing context when custom symbol point tool cancelled', () => {
        symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.drawing });
        activeCanvasService.activeTool$.next({ source: toolsProvider.customSymbolPoint.id });

        createComponent();

        activeCanvasService.activeTool$.next({ source: undefined });

        expect(symbolPointsFacade.activeContext().type).toEqual(SymbolPointContextType.none);
      });

      it('should reset defining context even if symbol point tool tool cancelled', () => {
        symbolPointsFacade.activeContext.set({
          type: SymbolPointContextType.defining,
          area: undefined,
          sourcePngUrl: undefined,
        });
        activeCanvasService.activeTool$.next({ source: toolsProvider.customSymbolPoint.id });

        createComponent();

        activeCanvasService.activeTool$.next({ source: undefined });

        expect(symbolPointsFacade.activeContext().type).toEqual(SymbolPointContextType.defining);
      });
    });
  });

  describe('Auto Rename', () => {
    it('should show the auto rename panel when the auto-rename menu option is selected', () => {
      createComponent();
      component.onSelectRenameMenuOption(RenameMenuOptions.AutoRename);

      fixture.detectChanges();

      expect(component.showAutoRenameDrawingPanel).toBeTrue();
    });

    it('should start auto rename process when auto rename option is selected', () => {
      const autoRenameApi = TestBed.inject(AutoRenameApi);
      spyOn(autoRenameApi, 'startAutoRename');
      createComponent().onSelectRenameMenuOption(RenameMenuOptions.AutoRename);

      expect(autoRenameApi.startAutoRename).toHaveBeenCalledWith({
        id: component.activeDrawing.id,
        name: component.activeDrawing.name,
        imageUrl: component.activeDrawing.pngPath,
      });
    });

    it('should toggle the rename drawing form on panel cancelled', () => {
      const autoRenameCancelledSubject = new Subject<any>();
      const autoRenameApi = TestBed.inject(AutoRenameApi);
      autoRenameApi.autoRenameCancelled$ = autoRenameCancelledSubject.asObservable();
      createComponent();

      (sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm as jasmine.Spy).calls?.reset();

      autoRenameCancelledSubject.next({});

      expect(sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
    });

    describe('autoRenameCompleted$', () => {
      it('should toggle the rename drawing form when auto rename completed', () => {
        const sharedGraphicalTakeoffFacade = TestBed.inject(SharedGraphicalTakeoffFacade);
        const autoRenameCompletedSubject = new Subject<any>();
        const autoRenameApi = TestBed.inject(AutoRenameApi);
        autoRenameApi.autoRenameCompleted$ = autoRenameCompletedSubject.asObservable();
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
        const autoRenameApi = TestBed.inject(AutoRenameApi);
        autoRenameApi.autoRenameCompleted$ = autoRenameCompletedSubject.asObservable();
        createComponent();

        autoRenameCompletedSubject.next({});

        expect(drawingsFacade.loadAll).toHaveBeenCalledWith('estimate-id-1');
      });
    });

    describe('Auto Rename snapshot', () => {
      it('should emit action when pattern search for auto rename completes', () => {
        const autoRenameApi = TestBed.inject(AutoRenameApi);
        spyOn(autoRenameApi, 'snapshotTaken');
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
        expect(autoRenameApi.snapshotTaken).toHaveBeenCalledWith(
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

  describe('mep-split-primary-drawing router-outlet', () => {
    it('should have router-outlet with name=mep-split-primary-drawing', () => {
      createComponent();

      const compiled = fixture.nativeElement;
      expect(compiled.querySelector('router-outlet[name="mep-split-primary-drawing"]')).toBeTruthy();
    });
  });
});
