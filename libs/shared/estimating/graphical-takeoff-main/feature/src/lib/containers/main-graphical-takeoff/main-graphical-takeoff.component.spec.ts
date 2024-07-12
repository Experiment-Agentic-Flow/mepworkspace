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
import { AnnotationObjectInfo, AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutoRenameDrawingsContainerComponent } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContext,
  AutocountContextType,
  MatchSelection,
  PatternSearchArea,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import {
  CompareDrawingsListComponent,
  DrawingCompareSidePanelComponent,
  SavedOverlaysService,
} from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { NOT_SET_SCALE_ID, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate, MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  ActiveCanvasService,
  CanvasManager,
  ObjectsSelectedCallbackData,
  SaveWorkspaceCallbackData,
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
  TOOL_TYPE,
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
import { SnackbarComponent } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoEvents, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { Guid } from 'guid-typescript';
import { MockComponent, MockDirective, MockService } from 'ng-mocks';
import { Message, MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, EMPTY, Observable, Subject, firstValueFrom, of } from 'rxjs';
import { MainGraphicalTakeoffComponent } from './main-graphical-takeoff.component';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { AddImageComponent, CanvasCallbackHandler, CanvasComponent, CanvasLayoutComponent, CanvasNavigationToolbarComponent, DataHandlerOptions, DrawingCanvasSnackbarService, ExportService, 
  HoverPanelComponent, 
  LinkedViewService, MainGraphicalTakeoffToolbarComponent, NotifyHandlerOptions, QuantityEventData, RenameDrawingComponent, 
  RenameDrawingMenuComponent, ToolsProvider } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import { StateService } from '../../application-services/state.service';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { AutoCountContainerComponent } from '@hcworkspace/shared/estimating/autocount/feature';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';


jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => { }),
    cloneDeep: jest.fn((options) => options),
  };
});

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
  let stateService: StateService;
  let stylesFacade: StylesFacade;
  let symbolPointsFacade: SymbolPointsFacade;
  let toastService: MepToastService;
  let toolsProvider: ToolsProvider;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let licenseApi: LicenseApi;
  let showRenameCurrentDrawingFormBehaviourSubject = new  Subject<boolean>;
  let annotationLayersApi: AnnotationLayersApi;
  let estimatesApi: EstimatesApi;
  let authenticateApi: AuthenticateApi;
  let drawingsApi: DrawingsApi;

  beforeEach(async () => {
    licenseApi = MockService(LicenseApi, {
      getFeatureFlagStatus: () => of(false),  
    });

    toolsProvider = new ToolsProvider(<any>{
      translate: (key: string) => key,
    },<any>{});
    
    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      showRenameCurrentDrawingForm$: showRenameCurrentDrawingFormBehaviourSubject.asObservable(),
      toggleRenameCurrentDrawingForm: () => {},
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
      selectedEstimateId$: EMPTY,
    });

    annotationLayersApi = MockService(AnnotationLayersApi, {
      layers$: of([]),
    });

    authenticateApi = MockService(AuthenticateApi, {
      userId$: EMPTY,
      userName$: EMPTY,
    });

    drawingsApi = MockService(DrawingsApi, {
      activeDrawingScale$: EMPTY,
    });

    annotationSerializer = MockService(AnnotationSerializer);
   // spyOnAllFunctions(annotationSerializer);
    annotationSerializer.ungroup = jest.fn().mockImplementation((group: AnnotationGroup) => group.annotations || []);

    annotationObjectInfo = MockService(AnnotationObjectInfo);
    //spyOnAllFunctions(annotationObjectInfo);

    autocountFacade = MockService(AutocountFacade, {
      activeContext$: of({ type: AutocountContextType.None } as AutocountContext),
      drawResults$: EMPTY,
      activeContextRequiresCanvas$: of(false),
      reviewOnDrawing$: EMPTY,
      reviewSymbolsInGrid$: EMPTY,
      selectedSearchId$: EMPTY,
      selectedSearch$: of({ searchId: 'searchId', isAutomated: false } as SearchResult),
    });
    //spyOnAllFunctions(autocountFacade);
    autocountFacade.activeContext = signal({ type: AutocountContextType.None } as AutocountContext);

    exportService = MockService(ExportService);
   // spyOnAllFunctions(exportService);
    exportService.exportDrawingWithAnnotations  = jest.fn().mockImplementation(() => Promise.resolve());

    multiWindowService = MockService(MultiWindowService);
    jest.spyOn(multiWindowService, 'onMessage').mockReturnValue(EMPTY as Observable<Message>);

    const drawing = {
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
    } as Drawing;

    stateService =  {
      currentDrawingScale$: EMPTY,
      currentAdderOrElevationValue$: of(null),
      selectDrawing(drawingId: string) {},
      canDeleteLinkedAnnotations() {},
      setScaleOnDrawing: jest.fn() as any,
      saveCalibratedDrawingScale: jest.fn as any,
      canvasSettings$: of({
        verticalLength: 'Adder',
        adderValue: 15,
      } as CanvasSettings),
      updateCurrentAdderOrElevationValue(value) {},
      selectedSubJob$: of(undefined),    
      updateSelectedMatches(matches: MatchSelection[]) {},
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

    activeCanvasService = MockService(ActiveCanvasService, {
      activeTool$: new BehaviorSubject(undefined),
      nextTakeoff$: EMPTY,
      takeoffEditingDisabled$: of(false),
      isMultiPageRunInProgress$: of(false),
      currentMultiPageRunInfo$: EMPTY,
      loadedDrawingId$: new BehaviorSubject<string>(null) as Observable<string>,
    });
   // spyOnAllFunctions(activeCanvasService);

    linkedViewService = MockService(LinkedViewService);
    jest.spyOn(linkedViewService, 'getTemporaryLinksForDrawing').mockReturnValue([]);
    linkedViewService.linkingProgress$ = of(LinkedViewStep.notStarted);

    canvasCallbackHandler = MockService(CanvasCallbackHandler);
   // spyOnAllFunctions(canvasCallbackHandler);

    canvasManager = MockService(CanvasManager);
   // spyOnAllFunctions(canvasManager);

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
    //spyOnAllFunctions(annotationsFacade);

    drawingsFacade = MockService(DrawingsFacade, {
      allActiveAndInactiveDrawings$: of([]),
    });
    (drawingsFacade.allActiveDrawings$ = of([
      drawing,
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
    ] as Drawing[])),
      (drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$ = EMPTY);
    drawingsFacade.selectedDrawing$ = new BehaviorSubject(drawing);

    estimatesFacade = MockService(EstimatesFacade, {
      selectedSubJob$: EMPTY,
    });

    toastService = MockService(MepToastService);
   // spyOnAllFunctions(toastService);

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
      baseFilters$: of({
        users: [],
        layers: [],
        annotationTypes: [],
        isDisabled: false,
      }),
    });
    //spyOnAllFunctions(annotationFiltersService);
    annotationFiltersService.filterAnnotationGroups  = jest.fn().mockImplementation((groups) => [...groups]);

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    //spyOnAllFunctions(drawingCanvasSnackbarService);

    savedOverlaysService = MockService(SavedOverlaysService);

    symbolPointsFacade = MockService(SymbolPointsFacade);
    //spyOnAllFunctions(symbolPointsFacade);
    symbolPointsFacade.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });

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
        MockComponent(AutoCountContainerComponent)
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
        { provide: StateService, useValue: stateService },
        { provide: Store, useValue: { select: () => EMPTY, dispatch: () => {}, pipe: () => {} } },
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: SymbolPointsFacade, useValue: symbolPointsFacade },
        { provide: ToolsProvider, useValue: toolsProvider },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: LicenseApi, useValue: licenseApi },
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: DrawingsApi, useValue: drawingsApi },
      ],
    }).compileComponents();
  });

  let component: MainGraphicalTakeoffComponent;
  let fixture: ComponentFixture<MainGraphicalTakeoffComponent>;

  beforeEach(() => {
    fixture = undefined;
    component = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    (canvasManager.cancelRun = jest.fn().mockClear());
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('signal effects', () => {
    it('should call drawingCanvasSnackbarService.toggleManageSymbolPoints when symbolPoint context is set to drawing', () => {
      symbolPointsFacade.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });

      createComponent();

      const toggleManageSymbolPointsSpy = drawingCanvasSnackbarService.toggleManageSymbolPoints = jest.fn();

      jest.spyOn(component.canvasComponent, 'processCommand');

      symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.drawing });

      fixture.detectChanges();

      expect(canvasManager.cancelRun).toHaveBeenCalled();
      expect(toggleManageSymbolPointsSpy.mock.lastCall).toEqual([true]);
      expect(component.canvasComponent.processCommand).toHaveBeenCalledWith(toolsProvider.customSymbolPoint);
    });

    it('should not call drawingCanvasSnackbarService.toggleManageSymbolPoints when symbolPoint context is set to defining', () => {
      symbolPointsFacade.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.drawing });

      createComponent();
      const toggleManageSymbolPointsSpy = drawingCanvasSnackbarService.toggleManageSymbolPoints = jest.fn();

      jest.spyOn(component.canvasComponent, 'processCommand');

      symbolPointsFacade.activeContext.set({
        type: SymbolPointContextType.defining,
        area: {} as PatternSearchArea,
        sourcePngUrl: '',
      });

      fixture.detectChanges();

      expect(canvasManager.cancelRun).toHaveBeenCalled();
      expect(toggleManageSymbolPointsSpy.mock.lastCall).toEqual([false]);
      expect(component.canvasComponent.processCommand).not.toHaveBeenCalled();
    });
  });

  describe('resetAnnotations', () => {
    it('should reset annotations for the drawing if there is an active drawing on init', () => {
      drawingsFacade.selectedDrawing$ = of({ id: '1234', isDigitalDrawing: true } as Drawing);
      annotationsFacade.loadAnnotationsForDrawing = jest.fn();

      createComponent();
      

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('1234');
    });

    it('should reset annotations if drawing id changed', () => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      drawingsFacade.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      (annotationsFacade.loadAnnotationsForDrawing = jest.fn().mockClear());

      selectedDrawingSubject.next({ id: 'drawingId-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-2');
    });

    it('should not reset annotations if legend changed but drawing id or scale did not change', () => {
      const scale = { id: 'scale-1' };
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1', scale } as Drawing);
      drawingsFacade.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      (annotationsFacade.loadAnnotationsForDrawing = jest.fn().mockClear());

      selectedDrawingSubject.next({ id: 'drawingId-1', scale, legend: { active: true } } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });

    it('should cancel run when scale changed and a scale was previously set', () => {
      jest.spyOn(activeCanvasService, 'isMultiPageRunInProgress', 'get').mockReturnValue(false);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: { id: 'existing-scale-id' },
        scaleId: 'existing-scale-id',
      } as Drawing);
      drawingsFacade.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      (annotationsFacade.loadAnnotationsForDrawing = jest.fn().mockClear());

      selectedDrawingSubject.next({
        id: 'drawingId-1',
        scale: { id: 'test-scale-id' },
        scaleId: 'test-scale-id',
      } as Drawing);

      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    it('should not cancel run when scale changed, but no scale was previously set', () => {
      jest.spyOn(activeCanvasService, 'isMultiPageRunInProgress', 'get').mockReturnValue(false);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: null,
        scaleId: NOT_SET_SCALE_ID,
      } as Drawing);
      drawingsFacade.selectedDrawing$ = selectedDrawingSubject;

      createComponent().ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing = jest.fn().mockClear());

      selectedDrawingSubject.next({
        id: 'drawingId-1',
        scale: { id: 'test-scale-id' },
        scaleId: 'test-scale-id',
      } as Drawing);

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });

    it('should not cancel run when drawing is changed and multi-page run is in progress', () => {
      jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue({} as MultiPageRunInfo);
      jest.spyOn(activeCanvasService, 'isMultiPageRunInProgress', 'get').mockReturnValue(true);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      drawingsFacade.selectedDrawing$ = selectedDrawingSubject;

      createComponent().ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing = jest.fn().mockClear());

      selectedDrawingSubject.next({ id: 'drawingId-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-2');

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });
  });

  it('activeDrawing$ should be drawingsFacade.selectedDrawing$', () => {
    // must be defined for use in template
    expect(createComponent().activeDrawing$).toBe(drawingsFacade.selectedDrawing$);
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
    drawingsFacade.selectedDrawing$ = of(undefined);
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
      expect(data).toBe(true);
      done();
    });
  });

  describe('navigationToolsDisabled$', () => {
    it('should emit true if there is no selected drawing', (done) => {
      (drawingsFacade.selectedDrawing$ as BehaviorSubject<Drawing>).next(null);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');

      createComponent().navigationToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not digital', (done) => {
      (drawingsFacade.selectedDrawing$ as BehaviorSubject<Drawing>).next({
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
      (drawingsFacade.selectedDrawing$ as BehaviorSubject<Drawing>).next({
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
      (drawingsFacade.selectedDrawing$ as BehaviorSubject<Drawing>).next(null);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not digital', (done) => {
      (drawingsFacade.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: false,
      } as Drawing);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not loaded on canvas', (done) => {
      (drawingsFacade.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('not-test-drawing-id');

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if reviewing autocount on drawing', (done) => {
      (drawingsFacade.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');
      autocountFacade.activeContext$ = of({ type: AutocountContextType.ReviewingOnDrawing });

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if adding missed autocount symbols', (done) => {
      (drawingsFacade.selectedDrawing$ as BehaviorSubject<Drawing>).next({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      (activeCanvasService.loadedDrawingId$ as BehaviorSubject<string>).next('test-drawing-id');
      autocountFacade.activeContext$ = of({ type: AutocountContextType.AddingMissedSymbols, radius: 50 });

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

  describe('linked view service linkingProgress$ 1', () => {
    it('should display the linked view next snackbar if linkingProgress$ is not notStarted', () => {
      linkedViewService.linkingProgress$ = of(LinkedViewStep.started);
      drawingCanvasSnackbarService.toggleLinkedViewFirst = jest.fn();

      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewFirst).toHaveBeenCalledWith(true);
    });

    it('should NOT display the linked view next snackbar if linkingProgress$ is notStarted', () => {
      linkedViewService.linkingProgress$ = of(LinkedViewStep.notStarted);
      drawingCanvasSnackbarService.toggleLinkedViewFirst = jest.fn();


      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewFirst).toHaveBeenCalledWith(false);
    });
  });

  describe('linked view service linkingProgress$ 2', () => {
    it('should display the linked view next snackbar if linkingProgress$ is not notStarted', () => {
      linkedViewService.linkingProgress$ = of(LinkedViewStep.started);
      drawingCanvasSnackbarService.toggleLinkedViewFirst = jest.fn();


      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewFirst).toHaveBeenCalledWith(true);
    });

    it('should NOT display the linked view next snackbar if linkingProgress$ is notStarted', () => {
      linkedViewService.linkingProgress$ = of(LinkedViewStep.notStarted);
      drawingCanvasSnackbarService.toggleLinkedViewSecond = jest.fn();
      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewSecond).toHaveBeenCalledWith(false);
    });
  });

  describe('onCompareDrawingClicked', () => {
    it('Should call showDrawingCompareDrawingListDialog', () => {
      createComponent();
      jest.spyOn(component, 'showDrawingCompareDrawingListDialog');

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
      canvasManager.resumeActiveTool = jest.fn();
      createComponent().onLinkedViewNextBtnClicked();

      expect(canvasManager.resumeActiveTool).toHaveBeenCalled();
    });
  });

  describe('onLinkedViewCancelled', () => {
    it('Should cancel run and reset any current linked views in progress ', () => {
      jest.spyOn(linkedViewService, 'resetTemporaryLinkedViews');

      createComponent();
      component.onLinkedViewCancelled();

      expect(canvasManager.cancelRun).toHaveBeenCalledWith(null);
      expect(linkedViewService.resetTemporaryLinkedViews).toHaveBeenCalled();
    });

    it('should hide the linked view next snackbar', () => {
      drawingCanvasSnackbarService.toggleLinkedViewFirst = jest.fn();
      createComponent().onLinkedViewCancelled();

      expect(drawingCanvasSnackbarService.toggleLinkedViewFirst).toHaveBeenCalledWith(false);
    });
  });

  describe('created with defaults', () => {
    it('should not break if allActiveDrawings$ emits null', () => {
      drawingsFacade.allActiveDrawings$ = of(null);

      expect(createComponent()).toBeTruthy();
    });

    it('should set the selected estimate id on ngOnInit', () => {
      estimatesApi.selectedEstimateId$ = of('Estimate123');

      createComponent();

      expect(component.selectedEstimateId).toEqual('Estimate123');
    });

    it('should set userName and userId from getDefaultUserSettings on ngOnInit', () => {
      authenticateApi.userName$ = of('user-name');
      authenticateApi.userId$ = of('user-id');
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
        jest.spyOn(component, 'toggleAdderMode');
        jest.spyOn(component, 'toggleAdderElevationPane');

        activeCanvasService.activeTool$.next({ name: 'testTool' });

        expect(component.toggleAdderMode).toHaveBeenCalledWith(false);
        expect(component.toggleAdderElevationPane).toHaveBeenCalledWith(false);
      });

      it('should enable the commit button on the adderElevationPane if the activetool is connectedLine and in elevation mode and the adderOrElevationValue value is not null', () => {
        createComponent();
        jest.spyOn(component.adderElevationPane, 'enableCommitButton');
        component.adderElevationMode = 'Elevation';
        component.adderOrElevationValue = 25;

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.adderElevationPane.enableCommitButton).toHaveBeenCalled();
      });

      it('should not enable the commit button on the adderElevationPane if the activetool is connectedLine and in elevation mode and the adderOrElevationValue value is null', () => {
        createComponent();
        jest.spyOn(component.adderElevationPane, 'enableCommitButton');
        component.adderElevationMode = 'Elevation';
        component.adderOrElevationValue = null;

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.adderElevationPane.enableCommitButton).not.toHaveBeenCalled();
      });

      it('should not enable the commit button on the adderElevationPane if the activetool is connectedLine and in elevation mode and the adderOrElevationValue value is 0', () => {
        createComponent();
        jest.spyOn(component.adderElevationPane, 'enableCommitButton');
        component.adderElevationMode = 'Elevation';
        component.adderOrElevationValue = 0;

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.adderElevationPane.enableCommitButton).not.toHaveBeenCalled();
      });

      it('should not enable the commit button on the adderElevationPane if the activetool is connectedLine and in adder mode', () => {
        createComponent();
        jest.spyOn(component.adderElevationPane, 'enableCommitButton');
        component.adderElevationMode = 'Adder';
        component.adderOrElevationValue = 25;

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.adderElevationPane.enableCommitButton).not.toHaveBeenCalled();
      });

      it('should not close the adder-elevation panel nor disable adder mode when activeTool is connectedLine', () => {
        createComponent();
        jest.spyOn(component, 'toggleAdderMode');
        jest.spyOn(component, 'toggleAdderElevationPane');

        activeCanvasService.activeTool$.next({ name: 'connectedLine' });

        expect(component.toggleAdderMode).not.toHaveBeenCalled();
        expect(component.toggleAdderElevationPane).not.toHaveBeenCalled();
      });
    });

    it('should set the currentScale when currentDrawingScale$ emits a value on ngOnInit', () => {
      stateService.currentDrawingScale$ = of(<any>{ id: 'test-scale-1' });
      createComponent();
      expect(component.currentScale).toEqual({ id: 'test-scale-1' });
    });
  });

  describe('canRotate$', () => {
    it('should only be true when there are no annotations and a drawing is selected and not resulted from compare', async () => {
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      annotationsFacade.annotationGroups$ = annotationGroups$;
      const selectedDrawing$ = new BehaviorSubject<Drawing>({ id: 'drawingId' } as Drawing);
      drawingsFacade.selectedDrawing$ = selectedDrawing$;

      createComponent();
      expect(await firstValueFrom(component.canRotate$)).toBe(true);

      annotationGroups$.next([{} as AnnotationGroup]);
      selectedDrawing$.next({ id: 'drawingId' } as Drawing);
      expect(await firstValueFrom(component.canRotate$)).toBe(false);

      annotationGroups$.next([]);
      selectedDrawing$.next({ id: 'drawingId', transformMatrix: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 } } as Drawing);
      expect(await firstValueFrom(component.canRotate$)).toBe(false);

      annotationGroups$.next([]);
      selectedDrawing$.next(null);
      expect(await firstValueFrom(component.canRotate$)).toBe(false);
    });
  });

  describe('isScaleSet', () => {
    it('should not set isScaleSet to true if activeDrawingScale$ has no data', () => {
      createComponent();

      expect(component.isScaleSet).toBe(false);
    });

    it('should not set isScaleSet to true if activeDrawingScale$ has falsy data', () => {
      drawingsApi.activeDrawingScale$ = of(null);

      createComponent();

      expect(component.isScaleSet).toBe(false);
    });

    it('should set isScaleSet to false if scaleId equals not set', () => {
      drawingsFacade.selectedDrawing$ = of(<any>{ scaleId: NOT_SET_SCALE_ID });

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

      jest.spyOn(component, 'streamActiveCanvasCommand');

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

      jest.spyOn(component, 'cancelMerge');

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

      jest.spyOn(component, 'cancelMerge');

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

      jest.spyOn(component, 'cancelSplit');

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

      jest.spyOn(component, 'cancelSplit');

      component.streamActiveCanvasCommand();
      fixture.detectChanges();

      flush();

      expect(component.cancelSplit).not.toHaveBeenCalled();
    }));

    describe('onToolSelected', () => {
      beforeEach(() => {
        createComponent();
        jest.spyOn(component, 'processCommand');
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
          jest.spyOn(component, 'showDrawingCompareDrawingListDialog');
          component.isDrawingComparePanelOpen = false;

          component.onToolSelected(toolsProvider['drawingCompare']);

          expect(component.showDrawingCompareDrawingListDialog).not.toHaveBeenCalled();
          expect(component.isDrawingComparePanelOpen).toEqual(true);
        });
      });

      it('should begin the linked view process and remove any temporary linked views on the canvas if the tool selected is linkedView', () => {
        const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
        jest.spyOn(linkedViewService, 'beginLinkingViews').mockImplementation(() => {});

        component.annotationGroups = groups;
        component.onToolSelected(toolsProvider['linkedViewAnnotation']);

        expect(linkedViewService.beginLinkingViews).toHaveBeenCalled();
      });

      it('should not begin the linked view process and not remove any temporary linked views if the tool selected is not linkedView', () => {
        jest.spyOn(linkedViewService, 'beginLinkingViews').mockImplementation(() => {});

        component.onToolSelected(toolsProvider['autoCount']);

        expect(linkedViewService.beginLinkingViews).not.toHaveBeenCalled();
      });

      it(`should not call process command when the command has callback function`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          callback: () => {},
        };
        jest.spyOn(dummyCanvasCommand, 'callback');

        component.onToolSelected(dummyCanvasCommand);

        expect(dummyCanvasCommand.callback).toHaveBeenCalledTimes(1);
        expect(component.processCommand).not.toHaveBeenCalled();
      });

      it(`should call openStyleSelector when the command is openStyleSelector`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.openStyleSelector,
        };
        jest.spyOn(component.mainToolbar, 'openStyleSelector');

        component.onToolSelected(dummyCanvasCommand);

        expect(component.mainToolbar.openStyleSelector).toHaveBeenCalledTimes(1);
      });

      it(`should call openLayerSelector when the command is openLayerSelector`, () => {
        const dummyCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.openLayerSelector,
        };
        jest.spyOn(component.mainToolbar, 'openLayerSelector');

        component.onToolSelected(dummyCanvasCommand);

        expect(component.mainToolbar.openLayerSelector).toHaveBeenCalledTimes(1);
        expect(component.processCommand).not.toHaveBeenCalled();
      });

      it(`should call toggleRenameCurrentDrawingWindow when the command is renameCurrentDrawing`, () => {
        const renameCanvasCommand = <CanvasCommand>{
          id: 'command-id',
          command: COMMAND.renameCurrentDrawing,
        };

        sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm = jest.fn().mockClear();
        component.onToolSelected(renameCanvasCommand);

        expect(sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
      });

      it(`should cancel auto rename when the command is renameCurrentDrawing`, () => {
        const autoRenameApi = TestBed.inject(AutoRenameApi);
        jest.spyOn(autoRenameApi, 'cancelAutoRename');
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
          jest.spyOn(component.renameDrawingComponent, 'selectInputText');

          sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm = jest.fn().mockClear();
          component.onToolSelected(renameCanvasCommand);
          tick(550);
        }));

        it(`should call toggleRenameCurrentDrawingWindow`, () => {
          expect(sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm).toHaveBeenCalledWith(true);
        });

        it(`should show manual rename drawing popup`, () => {
          expect(component.showManualRenameDrawing).toBeTruthy();
        });

        it(`should select drawing name input text`, () => {
          expect(component.renameDrawingComponent.selectInputText).toHaveBeenCalled();
        });
      });

      describe('downloadActiveDrawing', () => {
        it('should export the active drawing with filtered annotations if annotations are NOT hidden', (done) => {
          const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
          annotationsFacade.annotationGroups$ = annotationGroups$;

          const canvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.downloadActiveDrawing,
          };
          component.activeDrawing = { id: 'active-drawing-id' } as Drawing;
          jest.spyOn(activeCanvasService, 'hideAnnotations', 'get').mockReturnValue(false);

          component.onToolSelected(canvasCommand);

          setTimeout(() => {
            expect(exportService.exportDrawingWithAnnotations).toHaveBeenCalledWith('active-drawing-id', []);
            expect(component.processCommand).not.toHaveBeenCalled();

            done();
          });
        });

        it('should export the active drawing without any annotations if annotations are hidden', fakeAsync(() => {
          let resolvePromise;
          const promise = new Promise<void>((resolve) => {
            resolvePromise = resolve;
          });
          exportService.exportDrawingWithAnnotations  = jest.fn().mockImplementation(() => promise);

          const canvasCommand = <CanvasCommand>{
            id: 'command-id',
            command: COMMAND.downloadActiveDrawing,
          };
          component.activeDrawing = { id: 'active-drawing-id' } as Drawing;
          jest.spyOn(activeCanvasService, 'hideAnnotations', 'get').mockReturnValue(true);

          component.onToolSelected(canvasCommand);

          expect(exportService.exportDrawingWithAnnotations).toHaveBeenCalledWith('active-drawing-id', undefined);
          expect(component.processCommand).not.toHaveBeenCalled();
        }));
      });

      it(`should call getMeasurementReportData when the command is measurementSummary`, () => {
        const estimate = {
          id: 'estId1',
          name: 'Floor 1 estimate',
        } as Estimate;

        component.annotationsFacade.getMeasurementReportData = jest.fn();

        estimatesApi.selectedEstimate$ = of(estimate);
        estimatesApi.selectedEstimateId$ = of(estimate.id);
        drawingsFacade.allActiveDrawings$ = of([
          { name: 'drawing 1', id: 'drId1', scale: { drawingUoM: { name: 'Meter' } } },
          { name: 'drawing 2', id: 'drId2', scale: { drawingUoM: { name: 'Feet' } } },
        ] as Drawing[]);
        annotationLayersApi.layers$ = of([
          { id: 'layerId1', nodeName: 'Layer1' },
          { id: 'layerId2', nodeName: 'Layer2' },
        ] as LayerNode[]);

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

        component.onToolSelected({
          id: 'command-id',
          command: COMMAND.measurementSummary,
        } as CanvasCommand);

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

        estimatesApi.selectedEstimate$ = of(estimate);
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
          jest.spyOn(component, 'toggleAdderElevationPane');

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
          const showPaneSpy = jest.spyOn(component, 'toggleAdderElevationPane');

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
          const adderModeSpy = jest.spyOn(component, 'toggleAdderMode');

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
          const adderModeSpy = jest.spyOn(component, 'toggleAdderMode');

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
          jest.spyOn(activeCanvasService, 'activeTool', 'get').mockReturnValue(undefined);
          autocountFacade.drawPrimarySearch = jest.fn();

          createComponent().onToolSelected(toolsProvider.autoCountSearch);

          expect(autocountFacade.drawPrimarySearch).toHaveBeenCalled();
        });

        it('should close the autocount context if tool is already active', () => {
          jest.spyOn(activeCanvasService, 'activeTool', 'get').mockReturnValue(toolsProvider.autoCountSearch.tool);
          autocountFacade.closeContext = jest.fn();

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
        //spyOnAllFunctions(canvasComponent);
      });

      it('should process the command using canvas component', () => {
        canvasComponent.processCommand = jest.fn();
        const command = <any>{ id: '1234', executeImmediately: true };
        component.processCommand(command);
        expect(canvasComponent.processCommand).toHaveBeenCalledWith(command);
      });

      it('should do nothing if command is null', () => {
        canvasComponent.processCommand = jest.fn();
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
        jest.spyOn(component, 'cancelSplit');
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
        jest.spyOn(component, 'cancelMerge');
        component.onToolSelected(dummyCanvasCommand);

        expect(component.cancelMerge).toHaveBeenCalled();
      });
    });

    it('should call cancelMerge when the activeDrawingScale emits', () => {
      drawingsApi.activeDrawingScale$ = of(undefined);

      createComponent();
      jest.spyOn(component, 'cancelMerge');

      component.streamActiveScale();

      expect(component.cancelMerge).toHaveBeenCalled();
    });

    it('should call cancelSplit when the activeDrawingScale emits', () => {
      drawingsApi.activeDrawingScale$ = of(undefined);

      createComponent();
      jest.spyOn(component, 'cancelSplit');

      component.streamActiveScale();

      expect(component.cancelSplit).toHaveBeenCalled();
    });

    describe('onScaleChanged', () => {
      it('should set scale on drawing', () => {
        createComponent();
        component.activeDrawing = <any>{ id: 'drawing1' };
        (stateService.setScaleOnDrawing = jest.fn().mockClear());

        component.onScaleChanged(<any>{ id: 'test-scale' });

        expect(stateService.setScaleOnDrawing).toHaveBeenCalled();
      });
    });

    it('should emit scaleChanged when isAnnotationScaleUpdated$ emits a value on ngOnInit', () => {
      createComponent();
      const scaleChangedSpy = jest.spyOn(component.scaleChanged, 'emit');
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
        jest.spyOn(drawingsFacade, 'getDrawingsWithAnnotations');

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
      canvasManager.setDrawingCompareMode = jest.fn();
      createComponent().cancelDrawingCompareDialog();

      expect(component.isDrawingCompareListDialogVisible).toBeFalsy();
      expect(component.revisedDrawingForCompare).toBeFalsy();
      expect(canvasManager.setDrawingCompareMode).toHaveBeenCalledWith(false);
    });

    it('should start comparison of drawings', fakeAsync(() => {
      createComponent();
      jest.spyOn(component, 'compareDrawings');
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
      jest.spyOn(canvasElement.classList, 'add');
      jest.spyOn(canvasElement.classList, 'remove');
      jest.spyOn(document, 'getElementsByClassName').mockImplementation(((classNames) => {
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

          jest.spyOn(component, 'calculateScaleMultiplierRatio');
          jest.spyOn(component, 'updateAnnotationsForScaleChange');
        });

        describe('applyCalculatedScaleToPendingWorkspace()', () => {
          beforeEach(() => {
            component.pendingWorkspaceCalibration = {
              workspace: { id: 'workspace-id' },
              saveCallback: jest.fn(),
              cancelCallback: jest.fn()
            };

            jest.spyOn(Guid, 'create').mockReturnValue({ toString: () => 'new-guid' } as any);
          });

          it('should set a metric detail scale and save', (done) => {
            component.calculatedScale.drawingUoM.isMetric = true;

            component.pendingWorkspaceCalibration.saveCallback  = jest.fn().mockImplementation(() => {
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

            component.pendingWorkspaceCalibration.saveCallback  = jest.fn().mockImplementation(() => {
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

          it('should call saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with metric scale when isMetric is true', () => {
            stateService.setScaleOnDrawing = jest.fn();
            component.updateAnnotationsForScaleChange = jest.fn();
            stateService.saveCalibratedDrawingScale = jest.fn();
            component.calculatedScale.drawingUoM.isMetric = true; 

            component.onCalibrateComplete();
           
            expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              expect.objectContaining({
                name: '3.56cm = 12.34m',
              })
            );
           
            expect(stateService.setScaleOnDrawing).toHaveBeenCalled();
            expect(component.updateAnnotationsForScaleChange).toHaveBeenCalled();
          });

          it('should saveCalibratedDrawingScale, setScaleOnDrawing and updateAnnotationsForScaleChange with imperial scale', () => {
            component.calculatedScale.drawingUoM.isMetric = false;           
            stateService.saveCalibratedDrawingScale = jest.fn();

            component.onCalibrateComplete();

            expect(stateService.saveCalibratedDrawingScale).toHaveBeenCalledWith(
              expect.objectContaining({
                name: '1" = 12.34\'',
              })
            );
           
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
        canvasManager.setCalibrateKnownLength = jest.fn();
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
        jest.spyOn(component.mainToolbar, 'openScaleSelector');
      });

      describe('if workspace is pending calibration', () => {
        beforeEach(() => {
          component.pendingWorkspaceCalibration = {
            workspace: { id: 'workspace-id' },
            saveCallback: jest.fn(),
            cancelCallback: jest.fn()
          };
        });

        it('should cancel the workspace', (done) => {
          component.pendingWorkspaceCalibration.cancelCallback  = jest.fn().mockImplementation(() => {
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
        const element = { focus: jest.fn() };
        jest.spyOn(document, 'getElementById').mockImplementation(((elementId) => {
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
        drawingsFacade.selectedDrawing$ = of({ id: 'test-drawing-id' } as Drawing);
        estimatesApi.selectedEstimateId$ = of('test-estimate-id');
        estimatesFacade.selectedSubJob$ = of({ id: 'test-sub-job-id' } as SubJob);
        const annotations = [
          { id: '123', type: 'circle' },
          { id: '456', type: 'circle' },
        ] as Annotation[];
        
        const annotationGroup = {
          id: 'test-group-id',
          annotations: [...annotations],
        } as AnnotationGroup;
        annotationSerializer.getAnnotationObjectsAsAnnotationGroup = jest.fn().mockReturnValue(annotationGroup);
        annotationsFacade.setCurrentAnnotationGroup = jest.fn();
        createComponent();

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
        jest.spyOn(component.canvasCallback, 'emit');
        jest.spyOn(component, 'toggleAdderMode');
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
        jest.spyOn(component.canvasCallback, 'emit');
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
        const activateMultiPageRunSpy = jest.spyOn(component, 'activateMultiPageRun');

        component.onNotifyUser(event);
        fixture.detectChanges();
        expect(activateMultiPageRunSpy).toHaveBeenCalled();
      });
    });

    describe('runContinuedSuccessfullyCallBack', () => {
      it('should emit canvas callback', () => {
        createComponent();
        jest.spyOn(component.canvasCallback, 'emit');
        const event = {
          name: CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack,
          data: { takeoffId: null, groupId: 'groupId_234' },
        } as CanvasCallback;

        component.onNotifyUser(event);
        fixture.detectChanges();

        expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
      });

      it('should clear multi page run info', () => {
        activeCanvasService.clearMultiPageRunInfo = jest.fn();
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
        jest.spyOn(component.canvasCallback, 'emit');
        jest.spyOn(component, 'toggleAdderMode');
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
            const handleNotifyCallbackSpy = canvasCallbackHandler.handleNotifyCallback = jest.fn();
            const event = { name: callbackName, data: { foo: 'bar' } } as CanvasCallback;

            createComponent().onNotifyUser(event);

            expect(canvasCallbackHandler.handleNotifyCallback).toHaveBeenCalledWith(event, expect.any(Object));
            const options = handleNotifyCallbackSpy.mock.lastCall[1];

            expect(options).toBeDefined();
          });
        }
      );

      describe('cannotDeleteMultiDrawingLinkCallback', () => {
        it('should show warning toast', () => {
          const handleNotifyCallbackSpy = canvasCallbackHandler.handleNotifyCallback = jest.fn();
          toastService.warning = jest.fn();
          createComponent().onNotifyUser({} as CanvasCallback);
          const options = (handleNotifyCallbackSpy.mock.lastCall[1]) as NotifyHandlerOptions;

          options.cannotDeleteMultiDrawingLinkCallback();

          expect(toastService.warning).toHaveBeenCalledWith('sharedAnnotations.multiPageRun.toast.deleteWarning');
        });
      });

      describe('deleteLinkedAnnotationGroupCallback', () => {
        it('should set takeoffIdToDelete to the takeoffId of the object passed in and set isDeleteTakeoffDialogVisible to true', () => {
          const handleNotifyCallbackSpy = canvasCallbackHandler.handleNotifyCallback = jest.fn();
          createComponent();
          jest.spyOn(stateService, 'canDeleteLinkedAnnotations').mockReturnValue(true as any);
          component.takeoffIdToDelete = null;
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({} as CanvasCallback);
          const options = (handleNotifyCallbackSpy.mock.lastCall[1]) as NotifyHandlerOptions;

          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123456', groupId: 'test-groupId' });

          expect(component.takeoffIdToDelete).toBe('123456');
          expect(component.isDeleteTakeoffDialogVisible).toBe(true);
        });

        it('should show warning toast when linked annotations cannot be deleted ', () => {
          toastService.warning = jest.fn();
          const handleNotifyCallbackSpy = canvasCallbackHandler.handleNotifyCallback = jest.fn();
          createComponent();
          jest.spyOn(stateService, 'canDeleteLinkedAnnotations').mockReturnValue(false as any);
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({} as CanvasCallback);
          const options = (handleNotifyCallbackSpy.mock.lastCall[1]) as NotifyHandlerOptions;
           
          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123456', groupId: 'test-groupId' });

          expect(component.isDeleteTakeoffDialogVisible).toBe(false);
          expect(toastService.warning).toHaveBeenCalledWith('cannotDeleteTakeoffToast');
        });

        it('should set takeoffIdsToDelete with all takeoffId from annotation group of the object passed in and set isDeleteTakeoffDialogVisible to true', () => {
          const handleNotifyCallbackSpy = canvasCallbackHandler.handleNotifyCallback = jest.fn();
          const groups = <any>[{ id: '676', annotations: [{ takeoffId: '123' }, { takeoffId: '456' }] }];
          jest.spyOn(stateService, 'canDeleteLinkedAnnotations').mockReturnValue(true as any);

          createComponent();
          component.annotationGroups = groups;
          component.takeoffIdToDelete = null;
          component.takeoffIdsToDelete = [];
          component.isDeleteTakeoffDialogVisible = false;

          component.onNotifyUser({} as CanvasCallback);
          const options = (handleNotifyCallbackSpy.mock.lastCall[1]) as NotifyHandlerOptions;          
          options.deleteLinkedAnnotationGroupCallback({ takeoffId: '123', groupId: '676' });

          expect(component.takeoffIdToDelete).toBe('123');
          expect(component.takeoffIdsToDelete).toEqual(['123', '456']);
          expect(component.isDeleteTakeoffDialogVisible).toBe(true);
        });
      });
    });

    describe('objectsSelectedCallBack', () => {
      it('should set selected annotations', () => {
        annotationsFacade.setSelectedAnnotations = jest.fn();
        const data: ObjectsSelectedCallbackData = {
          selectedAnnotationIds: ['id-1', 'id-2'],
          isExternal: false,
        };
        const callback = {
          name: CANVAS_CALLBACK_NAME.objectsSelectedCallBack,
          data,
        } as CanvasCallback;

        createComponent().onNotifyUser(callback);

        expect(annotationsFacade.setSelectedAnnotations).toHaveBeenCalledTimes(1);
        expect(annotationsFacade.setSelectedAnnotations).toHaveBeenCalledWith(['id-1', 'id-2'], data.isExternal);
      });
    });

    describe('selectionClearedCallBack', () => {
      it('should clear selected annotations', () => {
        annotationsFacade.clearSelectedAnnotations = jest.fn();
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
        const showPaneSpy = jest.spyOn(component, 'toggleAdderElevationPane');
        component.activeCanvasToolName = 'connectedLine';
        component.isAddersAndElevationsEnabled = true;
        component.showAdderElevationPane = false;

        component.onNotifyUser(event);

        expect(showPaneSpy).toHaveBeenCalledWith(true);
      });

      it('should toggle the adder mode if Adder Mode', () => {
        createComponent();
        const adderModeSpy = jest.spyOn(component, 'toggleAdderMode');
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
        const adderModeSpy = jest.spyOn(component, 'toggleAdderMode');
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
        const activateSpy = jest.spyOn(component, 'onMergeModeActivated');

        const event = { name: CANVAS_CALLBACK_NAME.activateMergeModeCallback } as CanvasCallback;
        component.onNotifyUser(event);

        expect(activateSpy).toHaveBeenCalled();
      });
    });

    describe('activateSplitModeCallback', () => {
      it('should call onSplitModeActivated', () => {
        createComponent();
        const activateSpy = jest.spyOn(component, 'onSplitModeActivated');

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
        jest.spyOn(linkedViewService, 'linkAdded');
        annotationSerializer.getAnnotationObjectsAsAnnotationGroup = jest.fn().mockReturnValue(annotationGroup);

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
          expect.objectContaining({ drawingId: 'draw_123', id: 'group_123' }),
          { a: 123, b: 0, c: 0, d: 123, tx: 456, ty: 789 }
        );
      });
    });

    describe('toggleAutoCountResults', () => {
      it('should toggle toggle listing AutoCount results', () => {
        autocountFacade.toggleListingResults = jest.fn();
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
        annotationFiltersService.setOrClearFilterTakeoffIds = jest.fn();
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

    describe('cancelDrawingCompareCallBack', () => {
      it('should close the drawing compare panel but not call processCommand', () => {
        createComponent();
        component.isDrawingComparePanelOpen = true;

        jest.spyOn(component, 'processCommand');

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack,
        } as CanvasCallback);

        expect(component.processCommand).not.toHaveBeenCalled();
        expect(component.isDrawingComparePanelOpen).toBe(false);
      });
    });

    describe('drawingLoadedCallback', () => {
      it('should activate connected line tool if multi page run is in progress and drawing is different and scale is set and groupType is connectedLine', () => {
        createComponent();
        component.activeDrawing = <Drawing>{ id: 'drawing-id-2', scale: { id: '1222' }, scaleId: '1222' };

        jest.spyOn(component, 'processCommand');
        jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue(<MultiPageRunInfo>{
          revisionId: 'drawing-id-1',
          groupType: AnnotationGroupType.lengthTakeoff,
        });
        jest.spyOn(activeCanvasService, 'isMultiPageRunInProgress', 'get').mockReturnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        } as CanvasCallback);

        expect(component.processCommand).toHaveBeenCalledWith(toolsProvider.lengthTakeoffAnnotation);
      });

      it('should activate point group tool if multi page run is in progress and drawing is different and scale is set and groupType is pointGroup', () => {
        createComponent();
        component.activeDrawing = <Drawing>{ id: 'drawing-id-2', scale: { id: '1222' }, scaleId: '1222' };

        jest.spyOn(component, 'processCommand');
        jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue(<MultiPageRunInfo>{
          revisionId: 'drawing-id-1',
          groupType: AnnotationGroupType.manualCountTakeoff,
        });
        jest.spyOn(activeCanvasService, 'isMultiPageRunInProgress', 'get').mockReturnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        } as CanvasCallback);

        expect(component.processCommand).toHaveBeenCalledWith(toolsProvider.manualCountTakeoffAnnotation);
      });

      it('should not dispatch connectedLine tool for multi page run if drawing scale is not set', () => {
        createComponent();
        component.activeDrawing = <Drawing>{ id: 'drawing-id' };

        jest.spyOn(component, 'processCommand');
        jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue(<MultiPageRunInfo>{
          revisionId: 'drawing-id',
          groupType: AnnotationGroupType.lengthTakeoff,
        });
        jest.spyOn(activeCanvasService, 'isMultiPageRunInProgress', 'get').mockReturnValue(true);

        component.onNotifyUser({
          name: CANVAS_CALLBACK_NAME.drawingLoadedCallback,
        } as CanvasCallback);

        expect(component.processCommand).not.toHaveBeenCalled();
      });

      it('should not dispatch connectedLine tool for multi page run if multi page run info is not set', () => {
        createComponent();
        component.activeDrawing = <Drawing>{ id: 'drawing-id-2', scale: { id: '1222' }, scaleId: '1222' };

        jest.spyOn(component, 'processCommand');
        jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue(null);
        jest.spyOn(activeCanvasService, 'isMultiPageRunInProgress', 'get').mockReturnValue(true);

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
        const adderModeSpy = jest.spyOn(component, 'toggleAdderMode');
        const showPaneSpy = jest.spyOn(component, 'toggleAdderElevationPane');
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
      canvasManager.setElevation = jest.fn();
      const elevation = 10;

      createComponent().setElevation(elevation);

      expect(canvasManager.setElevation).toHaveBeenCalledWith(elevation);
    });
  });

  describe('onDataChanged()', () => {
    beforeEach(() => {
      createComponent();
      jest.spyOn(component.canvasCallback, 'emit');
      jest.spyOn(component.canvasLineItemAnnotationsUpdated, 'emit');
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

      const handleDataCallbackMockFn = canvasCallbackHandler.handleDataCallback = jest.fn();

      component.activeDrawing = { id: 'drawingId' } as Drawing;
      component.onDataChanged(fakeEvent);

      expect(canvasCallbackHandler.handleDataCallback).toHaveBeenCalledWith(
        fakeEvent,
        expect.any(Object),
        'drawingId'
      );
      const options = handleDataCallbackMockFn.mock.lastCall[1] as NotifyHandlerOptions;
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
        component.isIsometric = true;
        component.annotationGroups = <any>[{ id: '1' }];
        const handleDataCallbackMockFn = canvasCallbackHandler.handleDataCallback = jest.fn();

        component.onDataChanged(fakeEvent);
        const options = handleDataCallbackMockFn.mock.lastCall[1] as DataHandlerOptions;
        options.saveNewIsometricCallback(data);
 
        expect(component.isIsoQuantityHandled).toEqual(false);
      });
    });

    it(`should emit CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack`, () => {
      const handleDataCallbackSpy = canvasCallbackHandler.handleDataCallback = jest.fn();
      component.canvasCallback.emit = jest.fn();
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
      const options = (handleDataCallbackSpy.mock.lastCall[1]) as DataHandlerOptions;
      options.saveLinkedAnnotationGroupsCallBack([annotationGroupSaveObject]);

      const event = {
        name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack,
        data: [annotationGroupSaveObject],
      };

      expect(component.canvasCallback.emit).toHaveBeenCalledWith(event);
    });

    it('should emit updateLinkedAnnotationsCallback', () => {
      component.canvasLineItemAnnotationsUpdated.emit = jest.fn();
      const handleDataCallbackSpy = canvasCallbackHandler.handleDataCallback = jest.fn();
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
      const options = (handleDataCallbackSpy.mock.lastCall[1]) as DataHandlerOptions;       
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
      const handleDataCallbackSpy = canvasCallbackHandler.handleDataCallback = jest.fn();
      component.canvasLineItemAnnotationsUpdated.emit = jest.fn();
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
      const options = (handleDataCallbackSpy.mock.lastCall[1]) as DataHandlerOptions;    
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
      const handleDataCallbackSpy = canvasCallbackHandler.handleDataCallback = jest.fn();
      component.canvasCallback.emit = jest.fn();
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
      const options = (handleDataCallbackSpy.mock.lastCall[1]) as DataHandlerOptions;    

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

        jest.spyOn(popup, 'display');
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
        jest.spyOn(component, 'startCalibration');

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
      const loadJobStylesSpy = jest.spyOn(stylesFacade, 'loadJobStyles');
      const estimate: Estimate = <any>{
        id: 'id',
        name: 'estimateName',
        industry: DiscriminatorIndustry.Electrical,
      };
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of(estimate);

      createComponent();

      expect(loadJobStylesSpy).toHaveBeenCalledWith(estimate.id, estimate.industry);
    });

    it('should not load job styles when they are already loaded', () => {
      const stylesFacade = TestBed.inject(StylesFacade);
      stylesFacade.jobStyles$ = of(<any>[{ id: '1', jobId: 'job-id', name: 'style-name' }]);
      const loadJobStylesSpy = jest.spyOn(stylesFacade, 'loadJobStyles');

      const stateService = TestBed.inject(StateService);
      estimatesApi.selectedEstimateId$ = of('estimate-id');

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
      annotationLayersApi.layers$ = of(layers);

      createComponent();

      expect(component.layers).toBe(layers);
    });

    it('should not set value for layers when unsubscribe to observable', () => {
      createComponent();
      const layers = [{}, {}] as LayerNode[];
      const allLayersSubject = new Subject<LayerNode[]>();
      annotationLayersApi.layers$ = allLayersSubject.asObservable();

      component.ngOnInit(); // TODO: test without re-initializing
      component.ngOnDestroy();

      allLayersSubject.next(layers);

      expect(component.layers.length).toBe(0);
    });
  });

  describe('annotationGroups$', () => {
    it('should filter groups by sub-job id', async () => {
      const annotationGroups$ = new BehaviorSubject([
        { id: 'gid1', subJobId: 'subJobId1' },
        { id: 'gid2', subJobId: 'subJobId2' },
        { id: 'gid3' },
      ] as AnnotationGroup[]);
      annotationsFacade.annotationGroups$ = annotationGroups$;

      const selectedSubJob$ = new BehaviorSubject(undefined as SubJob);
      stateService.selectedSubJob$ = selectedSubJob$;

      createComponent();

      // no sub-job => keep everything
      expect(await firstValueFrom(component.annotationGroups$)).toEqual([
        { id: 'gid1', subJobId: 'subJobId1' },
        { id: 'gid2', subJobId: 'subJobId2' },
        { id: 'gid3' },
      ] as AnnotationGroup[]);

      selectedSubJob$.next({ id: 'subJobId1' } as SubJob);
      expect(await firstValueFrom(component.annotationGroups$)).toEqual([
        { id: 'gid1', subJobId: 'subJobId1' },
      ] as AnnotationGroup[]);
    });
  });

  describe('activeAnnotations$', () => {
    it('happy', async () => {
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      annotationsFacade.annotationGroups$ = annotationGroups$;
      const baseFilters$ = new BehaviorSubject({
        users: [
          {
            id: '1',
            name: 'Zaphod',
            isChecked: true,
          },
        ],
      } as AnnotationFilterState);
      annotationFiltersService.baseFilters$ = baseFilters$;
      const activeContextRequiresCanvas$ = new BehaviorSubject(false);
      autocountFacade.activeContextRequiresCanvas$ = activeContextRequiresCanvas$;
      const activeDrawing$ = new BehaviorSubject({ id: 'test-drawingId' } as Drawing);
      drawingsFacade.selectedDrawing$ = activeDrawing$;

      createComponent();

      // should emit based on initial values
      {
        expect(await firstValueFrom(component.activeAnnotations$)).toEqual([]);
      }

      // should emit based on annotationGroups$
      {
        annotationGroups$.next([
          {
            id: 'gid1',
            drawingId: 'test-drawingId',
            annotations: [
              { id: 'aid1-1', groupType: AnnotationGroupType.manualCountTakeoff },
              { id: 'aid1-2', groupType: AnnotationGroupType.manualCountTakeoff },
            ],
          },
          {
            id: 'gid2',
            drawingId: 'test-drawingId',
            annotations: [{ id: 'aid2-1', groupType: AnnotationGroupType.rectangularWorkspace }],
          },
          {
            id: 'gid3',
            drawingId: 'test-drawingId',
            annotations: [{ id: 'aid3-1', groupType: AnnotationGroupType.circle }],
          },
          {
            id: 'gid4',
            drawingId: 'test-drawingId',
            annotations: [{ id: 'aid4-1', groupType: AnnotationGroupType.polygonWorkspace }],
          },
        ] as AnnotationGroup[]);

        expect(await firstValueFrom(component.activeAnnotations$)).toEqual([
          { id: 'aid1-1', groupType: AnnotationGroupType.manualCountTakeoff },
          { id: 'aid1-2', groupType: AnnotationGroupType.manualCountTakeoff },
          { id: 'aid2-1', groupType: AnnotationGroupType.rectangularWorkspace },
          { id: 'aid3-1', groupType: AnnotationGroupType.circle },
          { id: 'aid4-1', groupType: AnnotationGroupType.polygonWorkspace },
        ] as UngroupedAnnotation[]);
      }

      // should reapply filtering when baseFilters$ emits
      {
        annotationFiltersService.filterAnnotationGroups  = jest.fn().mockImplementation((groups: AnnotationGroup[]) =>
          groups.filter((g) => g.annotations[0].groupType !== AnnotationGroupType.manualCountTakeoff)
        );
        baseFilters$.next({} as AnnotationFilterState);

        expect(await firstValueFrom(component.activeAnnotations$)).toEqual([
          { id: 'aid2-1', groupType: AnnotationGroupType.rectangularWorkspace },
          { id: 'aid3-1', groupType: AnnotationGroupType.circle },
          { id: 'aid4-1', groupType: AnnotationGroupType.polygonWorkspace },
        ] as UngroupedAnnotation[]);
      }

      // should only keep workspaces when reviewing autocount on drawing
      {
        activeContextRequiresCanvas$.next(true);

        expect(await firstValueFrom(component.activeAnnotations$)).toEqual([
          { id: 'aid2-1', groupType: AnnotationGroupType.rectangularWorkspace },
          { id: 'aid4-1', groupType: AnnotationGroupType.polygonWorkspace },
        ] as UngroupedAnnotation[]);
      }
    });

    it('should cancel merge and split on annotation filter change', () => {
      const baseFilters$ = new BehaviorSubject({
        users: [
          {
            id: '1',
            name: 'Zaphod',
            isChecked: true,
          },
        ],
      } as AnnotationFilterState);
      annotationFiltersService.baseFilters$ = baseFilters$;

      createComponent();

      (drawingCanvasSnackbarService.toggleAnnotationMerge = jest.fn().mockClear());
      (canvasManager.cancelMerge = jest.fn().mockClear());
      (drawingCanvasSnackbarService.toggleAnnotationSplit = jest.fn().mockClear());
      (canvasManager.cancelSplit = jest.fn().mockClear());

      baseFilters$.next({
        users: [
          {
            id: '1',
            name: 'Zaphod',
            isChecked: false,
          },
        ],
      } as AnnotationFilterState);

      expect(drawingCanvasSnackbarService.toggleAnnotationMerge).toHaveBeenCalledWith(false);
      expect(canvasManager.cancelMerge).toHaveBeenCalled();
      expect(drawingCanvasSnackbarService.toggleAnnotationSplit).toHaveBeenCalledWith(false);
      expect(canvasManager.cancelSplit).toHaveBeenCalled();
    });
  });

  describe('updateAnnotationFilterCategories()', () => {
    it('should update annotation filter categories when annotations or layers change', () => {
      const annotationGroups$ = new BehaviorSubject([
        { id: 'gid1', drawingId: 'did1', annotations: [{ id: 'aid1' }] },
      ] as AnnotationGroup[]);
      annotationsFacade.annotationGroups$ = annotationGroups$;

      const allLayers$ = new BehaviorSubject([{ id: 'lid1' }] as LayerNode[]);
      annotationLayersApi.layers$ = allLayers$;

      const update = annotationFiltersService.updateAnnotationFilterCategories = jest.fn();
      createComponent();

      expect(update).toHaveBeenCalledWith(
        [{ id: 'gid1', drawingId: 'did1', annotations: [{ id: 'aid1' }] }],
        [{ id: 'lid1' }],
        true // reset on first try
      );
      update.mockClear();

      allLayers$.next([{ id: 'lid1' }, { id: 'lid2' }] as LayerNode[]);
      expect(update).toHaveBeenCalledWith(
        [{ id: 'gid1', drawingId: 'did1', annotations: [{ id: 'aid1' }] }],
        [{ id: 'lid1' }, { id: 'lid2' }],
        false // drawing did not change
      );
      update.mockClear();

      annotationGroups$.next([
        { id: 'gid2', drawingId: 'did2', annotations: [{ id: 'aid2' }] },
        { id: 'gid3', drawingId: 'did2', annotations: [{ id: 'aid3' }] },
      ] as AnnotationGroup[]);
      expect(update).toHaveBeenCalledWith(
        [
          { id: 'gid2', drawingId: 'did2', annotations: [{ id: 'aid2' }] },
          { id: 'gid3', drawingId: 'did2', annotations: [{ id: 'aid3' }] },
        ],
        [{ id: 'lid1' }, { id: 'lid2' }],
        true // drawing changed
      );
    });

    it('should update annotation filter categories when "sharedAnnotations" translations loaded successfully', () => {
      const annotationGroups = [
        { id: '1', user: { id: 'a1', name: 'Test' }, annotations: [{ layerId: 'a1', hidden: false }] },
      ] as AnnotationGroup[];
      annotationsFacade.annotationGroups$ = of(annotationGroups);

      const translocoEvents$ = new Subject<TranslocoEvents>();
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.events$ = translocoEvents$;

      createComponent();

      const update = annotationFiltersService.updateAnnotationFilterCategories = jest.fn();
      update.mockClear();

      translocoEvents$.next({
        type: 'translationLoadSuccess',
        payload: { scope: 'sharedAnnotations' },
      } as TranslocoEvents);

      expect(update).toHaveBeenCalledWith(annotationGroups, [], true);
    });
  });

  describe('delete button clicked', () => {
    it('should call deleteTakeoff with the estimateLineItemId when delete is clicked', fakeAsync(() => {
      createComponent();
      component.takeoffIdToDelete = '123456';
      component.isDeleteTakeoffDialogVisible = true;
      fixture.detectChanges();
      const buttonElement = fixture.debugElement.query(By.css('#buttonDeleteAnnotations'));

      jest.spyOn(component.canvasAnnotationsDeleted, 'emit');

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
      const canvasAnnotationsDeletedSpy = jest.spyOn(component.canvasAnnotationsDeleted, 'emit');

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
      jest.spyOn(component.canvasAnnotationsDeleted, 'emit');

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
      jest.spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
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
      jest.spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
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
      jest.spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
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
      jest.spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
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
      jest.spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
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
      jest.spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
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
      jest.spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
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
      const deselectSpy = jest.spyOn(component.drawingViewToolbarComponent, 'deselectFiltersAndViews');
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
      jest.spyOn(stateService, 'selectDrawing');

      createComponent();
      jest.spyOn(component.mainToolbar, 'openScaleSelector');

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
      jest.spyOn(linkedViewService, 'isLinkingInProgress').mockReturnValue(true);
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
      drawingsFacade.selectedDrawing$ = selectedDrawingSubject.asObservable();

      jest.spyOn(activeCanvasService, 'isMultiPageRunInProgress', 'get').mockReturnValue(false);
      jest.spyOn(activeCanvasService, 'currentMultiPageRunInfo', 'get').mockReturnValue(<any>{
        revisionId: 'some-id',
      });

      createComponent();

      jest.spyOn(component, 'processCommand');

      fixture.detectChanges();
      selectedDrawingSubject.next({ id: 'new-drawing-id' } as Drawing);
      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    it('should isMultiPageRunDrawingChanged true when drawing changed', () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'some-id' });
      const selectedDrawingSubject = new BehaviorSubject(<any>{ id: 'some-id' });
      drawingsFacade.selectedDrawing$ = selectedDrawingSubject.asObservable();

      createComponent();

      selectedDrawingSubject.next(<any>{ id: 'new-drawing-id' });

      expect(component.isMultiPageRunDrawingChanged).toBeTruthy();
    });

    it('should isMultiPageRunDrawingChanged false when drawing changed and it is same as previous', () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'drawing-id' });
      drawingsFacade.selectedDrawing$ = of(<any>{ id: 'drawing-id' });

      createComponent();

      expect(component.isMultiPageRunDrawingChanged).toBeFalsy();
    });

    describe('drawing changed', () => {
      it('should call closeLeftCanvasPanel for physical drawings if filter and views panel is open', () => {
        const selectedDrawing$ = new BehaviorSubject<Drawing>({
          id: 'drawing-id',
          isDigitalDrawing: true,
          name: 'digital-drawing',
        } as Drawing);
        drawingsFacade.selectedDrawing$ = selectedDrawing$;

        createComponent();
        component.leftCanvasPanelTitleText = 'Test';
        jest.spyOn(component, 'closeLeftCanvasPanel');

        selectedDrawing$.next({ id: 'drawing-id', isDigitalDrawing: false, name: 'physical-drawing' } as Drawing);

        expect(component.closeLeftCanvasPanel).toHaveBeenCalled();
      });

      it('should not call closeLeftCanvasPanel for digital drawings', () => {
        const selectedDrawing$ = new BehaviorSubject<Drawing>({
          id: 'drawing-id1',
          isDigitalDrawing: true,
          name: 'digital-drawing1',
        } as Drawing);
        drawingsFacade.selectedDrawing$ = selectedDrawing$;

        createComponent();
        component.leftCanvasPanelTitleText = 'Test';
        jest.spyOn(component, 'closeLeftCanvasPanel');

        selectedDrawing$.next({ id: 'drawing-id2', isDigitalDrawing: true, name: 'digital-drawing2' } as Drawing);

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
        const setElevationSpy = jest.spyOn(component, 'setElevation');
        jest.spyOn(stateService, 'updateCurrentAdderOrElevationValue');
        component.adderElevationMode = 'Adder';
        component.adderCanvasValue = 0;

        component.onAdderOrElevationValueSubmitted(10.25);

        expect(component.adderCanvasValue).toBe(10.25);
        expect(setElevationSpy).not.toHaveBeenCalled();
        expect(stateService.updateCurrentAdderOrElevationValue).toHaveBeenCalledWith(10.25);
      });

      it('should call to set elevation value if in "Elevation" mode', () => {
        createComponent();
        const setElevationSpy = jest.spyOn(component, 'setElevation');
        component.adderElevationMode = 'Elevation';
        component.adderCanvasValue = 42;

        component.onAdderOrElevationValueSubmitted(10.25);

        expect(setElevationSpy).toHaveBeenCalledWith(10.25);
        expect(component.adderCanvasValue).toBe(42);
      });
    });
  });

  describe('onMergeModeActivated', () => {
    it('should call toggleAnnotationMerge with true', () => {
      drawingCanvasSnackbarService.toggleAnnotationMerge = jest.fn();
      createComponent().onMergeModeActivated();

      expect(drawingCanvasSnackbarService.toggleAnnotationMerge).toHaveBeenCalledWith(true);
    });
  });

  describe('cancelMerge', () => {
    it('should call toggleAnnotationMerge with false and call cancelMerge on the canvasManager', () => {
      canvasManager.cancelMerge = jest.fn();
      drawingCanvasSnackbarService.toggleAnnotationMerge = jest.fn();

      createComponent().onMergeModeCancelled();

      expect(canvasManager.cancelMerge).toHaveBeenCalled();
      expect(drawingCanvasSnackbarService.toggleAnnotationMerge).toHaveBeenCalledWith(false);
    });
  });

  describe('onMergeModeCancelled', () => {
    it('should call cancelMerge', () => {
      createComponent();
      jest.spyOn(component, 'cancelMerge');

      component.onMergeModeCancelled();

      expect(component.cancelMerge).toHaveBeenCalled();
    });
  });

  describe('onSplitModeActivated', () => {
    it('should call toggleAnnotationSplit with true', () => {
      drawingCanvasSnackbarService.toggleAnnotationSplit = jest.fn();
      createComponent().onSplitModeActivated();

      expect(drawingCanvasSnackbarService.toggleAnnotationSplit).toHaveBeenCalledWith(true);
    });
  });

  describe('onSplitModeCancelled', () => {
    it('should call the cancelSplit method to cancel the split operation', () => {
      createComponent();
      jest.spyOn(component, 'cancelSplit');

      component.onSplitModeCancelled();

      expect(component.cancelSplit).toHaveBeenCalled();
    });
  });

  describe('cancelSplit', () => {
    it('should call toggleAnnotationSplit with false and cancel the split operation', () => {
      canvasManager.cancelSplit = jest.fn();
      drawingCanvasSnackbarService.toggleAnnotationSplit = jest.fn();
      createComponent().cancelSplit();

      expect(drawingCanvasSnackbarService.toggleAnnotationSplit).toHaveBeenCalledWith(false);
      expect(canvasManager.cancelSplit).toHaveBeenCalled();
    });
  });

  describe('onQuantitySubmitted()', () => {
    it('should call onQuantitySubmitted when click on save button of quantity popup', fakeAsync(() => {
      canvasCallbackHandler.saveAnnotationObjects = jest.fn();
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
      annotationSerializer.getAnnotationObjectsAsAnnotationGroup = jest.fn().mockReturnValue({
        annotations: [],
      } as AnnotationGroup);

      createComponent();
      
      component.quantityEventData = fakeEvent.data;
      component.annotationGroups = [];
      component.activeDrawing.id = 'a1';
      component.onQuantitySubmitted(6);     

      tick();
      expect(canvasCallbackHandler.saveAnnotationObjects).toHaveBeenCalledWith(
        mockObject,
        <any>{ countedLength: 6, countedCount: 0 },
        fakeEvent.data.options,
        expect.any(Object),
        'a1'
      );
    }));
  });

  describe('onQuantityCanceled()', () => {
    it('should call annotationsFacade.loadAnnotationsForDrawing twice on call for onQuantityCanceled', () => {
      annotationsFacade.loadAnnotationsForDrawing = jest.fn()
      createComponent();
      component.activeDrawing.id = 'a1';
      component.isIsoQuantityHandled = false;
      component.onQuantityCanceled();

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('a1');
      //gets called once on reset and once on loadAnnotationsForDrawing
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledTimes(2);
    });

    it('should call annotationsFacade.loadAnnotationsForDrawing after onQuantitySubmitted only once', fakeAsync(() => {
      annotationsFacade.loadAnnotationsForDrawing = jest.fn();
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
      annotationSerializer.getAnnotationObjectsAsAnnotationGroup = jest.fn().mockReturnValue({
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
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledTimes(1);
    }));

    it('should call annotationsFacade.loadAnnotationsForDrawing after onDataChanged', () => {
      annotationsFacade.loadAnnotationsForDrawing = jest.fn();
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

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('a1');
    });
  });

  describe('compareDrawings()', () => {
    it('should close the drawing list modal', () => {
      createComponent().compareDrawings();
      expect(component.isDrawingCompareListDialogVisible).toBe(false);
    });

    it('should not start drawing compare process, if scales of original and revised drawing are not equal, and should notify user about changing scale', () => {
      createComponent();
      jest.spyOn(component, 'startDrawingCompare');
      component.activeDrawing = <any>{ id: 'abc', scaleId: '123' };
      component.revisedDrawingForCompare = <any>{ id: 'def', scaleId: '456' };
      component.compareDrawings();

      expect(component.showScaleChangeNotificationPopUp).toBeTruthy();
      expect(component.startDrawingCompare).not.toHaveBeenCalled();
    });

    it('should emit the drawings config if original and revised drawing are selected', () => {
      createComponent();
      jest.spyOn(component.activateDrawingCompareMode, 'emit');
      component.activeDrawing = <any>{ id: 'abc' };
      component.revisedDrawingForCompare = <any>{ id: 'def' };
      const expected = {
        originalDrawing: component.activeDrawing,
        revisedDrawing: component.revisedDrawingForCompare,
        realignMode: false,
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
        jest.spyOn(component.activateDrawingCompareMode, 'emit');
        component.activeDrawing = activeDrawing;
        component.revisedDrawingForCompare = revisedDrawing;

        component.compareDrawings();

        expect(component.activateDrawingCompareMode.emit).not.toHaveBeenCalled();
      });
    });
  });

  describe('realignDrawings', () => {
    it('should emit the drawings config and realignMode', () => {
      createComponent();
      jest.spyOn(component.activateDrawingCompareMode, 'emit');

      const drawing1 = {
        id: 'abc',
        scaleId: '123',
      } as Drawing;

      const drawing2 = {
          id: 'def',
          scaleId: '456',
      } as Drawing;

      const drawing3 = {
        id: 'test',
        scaleId: '789',
      } as Drawing;

      const overlay = {
        initialDrawingId: 'abc',
        revisedDrawingId: 'def',
      } as DrawingOverlay;

      const expected = {
        originalDrawing: drawing1,
        revisedDrawing: drawing2,
        realignMode: true,
      };

      component.allActiveAndInactiveDrawings = [drawing1, drawing2, drawing3]
      component.realignDrawings(overlay);

      expect(component.activateDrawingCompareMode.emit).toHaveBeenCalledWith(expected);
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
      jest.spyOn(component, 'startDrawingCompare');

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
      const changeSpy = jest.spyOn(component, 'changeDrawing');

      component.onNotifyUser({
        name: CANVAS_CALLBACK_NAME.changeDrawingCallBack,
        data,
      } as CanvasCallback);

      expect(changeSpy).toHaveBeenCalledWith(data);
    });
  });

  describe('updateAnnotationReviewCallback', () => {
    it('should updateAnnotationReviewStyle', () => {
      canvasManager.updateAnnotationReviewStyle = jest.fn()
      const target: any = {
        searchId: '_searchId_',
        className: '_className_',
        selectId: '_selectId_',
      };

      createComponent().onNotifyUser({
        name: CANVAS_CALLBACK_NAME.updateAnnotationReviewCallback,
        data: { target },
      } as CanvasCallback);

      expect(canvasManager.updateAnnotationReviewStyle).toHaveBeenCalledWith(target);
    });

    it('should updateSelectedMatches', () => {
      stateService.updateSelectedMatches = jest.fn();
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

      expect(stateService.updateSelectedMatches).toHaveBeenCalledWith(selectedMatches);
    });
  });

  describe('isIsometricDrawingWithAnnotation$', () => {
    it('should only be true if the selected drawing has iso scale and there are annotations', async () => {
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([{ annotations: [{}] }] as AnnotationGroup[]);
      annotationsFacade.annotationGroups$ = annotationGroups$;

      const isoScale = { scaleType: ScaleType.NoScale } as Drawing['scale'];
      const selectedDrawing$ = new BehaviorSubject<Drawing>({ id: 'drawingId', scale: isoScale } as Drawing);
      drawingsFacade.selectedDrawing$ = selectedDrawing$;

      createComponent();
      expect(await firstValueFrom(component.isIsometricDrawingWithAnnotation$)).toBe(true);

      selectedDrawing$.next({ id: 'drawingId', scale: { scaleType: ScaleType.Metric } } as Drawing);
      expect(await firstValueFrom(component.isIsometricDrawingWithAnnotation$)).toBe(false);

      annotationGroups$.next([]);
      selectedDrawing$.next({ id: 'drawingId', scale: isoScale } as Drawing);
      expect(await firstValueFrom(component.isIsometricDrawingWithAnnotation$)).toBe(false);
    });
  });

  describe('Rename Toolbar Item', () => {
    it('should show rename menu when the rename toolbar item is selected and auto-rename is enabled', () => {
      createComponent();
      component.onToolSelected({
        command: COMMAND.renameCurrentDrawing,
        state: false,
      } as CanvasCommand);
      expect(component.showRenameMenu).toBe(true);
    });

    it('should hide the rename menu when the rename toolbar item is de-selected and auto-rename is enabled', () => {
      createComponent();

      component.onToolSelected({
        command: COMMAND.renameCurrentDrawing,
        state: true, // state when deselected
      } as CanvasCommand);

      expect(component.showRenameMenu).toBe(false);
    });

    it('should NOT show rename menu when the rename toolbar item is selected and auto-rename is disabled ', () => {
      createComponent();

      component.onToolSelected({ command: COMMAND.renameCurrentDrawing, state: true } as CanvasCommand);

      expect(component.showRenameMenu).toBe(false);
    });

    it('should hide the rename dialog when the rename toolbar item is deselected and auto-rename is disabled', () => {
      createComponent();

      component.onToolSelected({ command: COMMAND.renameCurrentDrawing, state: true } as CanvasCommand);

      expect(component.showManualRename).toBe(false);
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
      jest.spyOn(component, 'cancelMerge');
      jest.spyOn(component, 'cancelSplit');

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
        activeCanvasService.setMultiPageRunInfo = jest.fn();
        createComponent().activateMultiPageRun({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

        expect(activeCanvasService.setMultiPageRunInfo).toHaveBeenCalledWith({
          revisionId: 'drawing-id-1',
        } as MultiPageRunInfo);
      });

      it('should open drawing selector if drawings panel is NOT shown', () => {
        createComponent();
        jest.spyOn(component.drawingTab, 'toggleMenu');
        component.showDrawingsPanel = false;

        component.activateMultiPageRun({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

        expect(component.drawingTab.toggleMenu).toHaveBeenCalled();
      });

      it('should NOT open drawing selector if drawings panel is shown', () => {
        createComponent();
        jest.spyOn(component.drawingTab, 'toggleMenu');
        component.showDrawingsPanel = true;

        component.activateMultiPageRun({ revisionId: 'drawing-id-1' } as MultiPageRunInfo);

        expect(component.drawingTab.toggleMenu).not.toHaveBeenCalled();
      });
    });

    it(`should display multiPageRun select snackbar when drawing has not changed`, () => {
      drawingCanvasSnackbarService.toggleMultiPageRunSelect = jest.fn();
      drawingCanvasSnackbarService.toggleMultiPageRunInProgress = jest.fn();
      drawingCanvasSnackbarService.toggleMultiPageRunNoScale = jest.fn();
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
      drawingCanvasSnackbarService.toggleMultiPageRunSelect = jest.fn();
      drawingCanvasSnackbarService.toggleMultiPageRunInProgress = jest.fn();
      drawingCanvasSnackbarService.toggleMultiPageRunNoScale = jest.fn();
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{
        revisionId: 'drawing-id-test',
        scale: { id: 'test' },
        scaleId: 'test',
      });
      drawingsFacade.selectedDrawing$ = of(<any>{ scaleId: 'test' });

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`should display multiPageRun no scale snackbar when drawing has changed to one without a set scale`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(<any>{ revisionId: 'drawing-id-test' });
      drawingCanvasSnackbarService.toggleMultiPageRunSelect = jest.fn();
      drawingCanvasSnackbarService.toggleMultiPageRunInProgress = jest.fn();
      drawingCanvasSnackbarService.toggleMultiPageRunNoScale = jest.fn();
      drawingsFacade.selectedDrawing$ = of(<any>{ scaleId: NOT_SET_SCALE_ID });

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
    });

    it(`should hide all multiPageRun snackbars when multi page run is not in progress`, () => {
      activeCanvasService.currentMultiPageRunInfo$ = of(null);
      drawingCanvasSnackbarService.toggleMultiPageRunSelect = jest.fn();
      drawingCanvasSnackbarService.toggleMultiPageRunInProgress = jest.fn();
      drawingCanvasSnackbarService.toggleMultiPageRunNoScale = jest.fn();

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
        expect.objectContaining({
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
      jest.spyOn(component, 'onSelectedDrawingChanged');

      component.changeDrawing('mockDrawingId1');

      expect(component.onSelectedDrawingChanged).toHaveBeenCalled();
    });

    it('should handle change drawing invalid drawing id', () => {
      createComponent();
      jest.spyOn(component, 'onSelectedDrawingChanged');

      component.changeDrawing('invalid-id');

      expect(component.onSelectedDrawingChanged).not.toHaveBeenCalled();
    });
  });

  describe('onHoverPanelEvent', () => {
    it('should call changeDrawing with the drawingId', () => {
      createComponent();
      const data = { linkType: LinkType.MultiDrawingLink, drawingId: '1' };
      const changeSpy = jest.spyOn(component, 'changeDrawing');

      component.onHoverPanelEvent(data);

      expect(changeSpy).toHaveBeenCalledWith(data.drawingId);
    });

    it('should call onNavigateToLinkedView with data', () => {
      createComponent();
      const data = { linkType: LinkType.LinkedViewLink, drawingId: '1' };
      const changeSpy = jest.spyOn(component, 'onNavigateToLinkedView');

      component.onHoverPanelEvent(data);

      expect(changeSpy).toHaveBeenCalledWith(data);
    });
  });

  describe('hasVisibleAnnotations$', () => {
    it('should emit true if there is at least one annotation that is not hidden', async () => {
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      annotationsFacade.annotationGroups$ = annotationGroups$;

      createComponent();
      expect(await firstValueFrom(component.hasVisibleAnnotations$)).toEqual(false);

      annotationGroups$.next([
        {
          annotations: [{ id: '1', hidden: true }],
        },
      ] as AnnotationGroup[]);
      expect(await firstValueFrom(component.hasVisibleAnnotations$)).toEqual(false);

      annotationGroups$.next([
        {
          annotations: [{ id: '1', hidden: false }],
        },
      ] as AnnotationGroup[]);
      expect(await firstValueFrom(component.hasVisibleAnnotations$)).toEqual(true);
    });
  });

  describe('create style modal', () => {
    it('should hide the modal on onCreateStyleCanceled', () => {
      jest.spyOn(stylesFacade, 'toggleCreateStyleDialog');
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
      jest.spyOn(component.cancelCurrentTakeoff, 'emit');

      component.onCancelCurrentTakeoff();

      expect(component.cancelCurrentTakeoff.emit).toHaveBeenCalled();
    });
  });

  describe('onNavigateToLinkedView', () => {
    it('should navigate to the linked view', () => {
      const link = { drawingId: 'dummy-id', viewport: { a: 1, tx: 2, ty: 3 } };
      canvasManager.setDrawingView = jest.fn();

      createComponent().onNavigateToLinkedView(link);
      fixture.detectChanges();

      expect(canvasManager.setDrawingView).toHaveBeenCalledWith(link.drawingId, link.viewport);
    });
  });

  describe('ngOnInit()', () => {
    it('should ensure all snackbars are hidden', () => {
      drawingCanvasSnackbarService.hideAllSnackbars = jest.fn();
      createComponent();

      expect(drawingCanvasSnackbarService.hideAllSnackbars).toHaveBeenCalled();
    });

    it('should call sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds on init when takeoffIdToSelect has value', () => {
      sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds = jest.fn();
      fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.takeoffIdToSelect = new BehaviorSubject('3');
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith(['3']);
    });

    [undefined, null].forEach((takeoffId) => {
      it('should not call sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds on init when takeoffIdToSelect has no value', () => {
        sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds = jest.fn();
        fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
        component = fixture.componentInstance;
        component.takeoffIdToSelect = new BehaviorSubject(takeoffId);
        fixture.detectChanges();

        expect(sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds).not.toHaveBeenCalled();
      });
    });

    describe('detachedWindow', () => {
      let detachedMessageSubject: Subject<DetachedMessage>;

      beforeEach(() => {
        detachedMessageSubject = new Subject<DetachedMessage>();
        multiWindowService.onMessage = jest.fn().mockReturnValue(
          detachedMessageSubject.asObservable() as Observable<Message>
        );
      });

      describe('event = "annotationsUpdated"', () => {
        it('should reload annotations if activeDrawing == activeDrawing from secondary window', () => {
          annotationsFacade.loadAnnotationsForDrawing = jest.fn().mockClear();

          createComponent();
          detachedMessageSubject.next({
            data: { drawingId: 'mockDrawingId1' },
            event: 'annotationsUpdated',
          });

          expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('mockDrawingId1');
        });

        it('should NOT reload annotations if activeDrawing != activeDrawing from secondary window', () => {
          createComponent();
          annotationsFacade.loadAnnotationsForDrawing = jest.fn().mockClear();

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
        createComponent();
        showRenameCurrentDrawingFormBehaviourSubject.next(value);
        expect(component.showRenameCurrentDrawingForm).toEqual(value);
      });
    });
  });

  describe('onCloseCurrentOverlay', () => {
    it('should set currentDrawingOverlay to null and call SavedOverlaysService', () => {
      const overlaysService = TestBed.inject(SavedOverlaysService);
      jest.spyOn(overlaysService, 'closeOverlayClicked');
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

      expect(component.showAutoRenameDrawingPanel).toBe(true);
    });

    it('should start auto rename process when auto rename option is selected', () => {
      const autoRenameApi = TestBed.inject(AutoRenameApi);
      jest.spyOn(autoRenameApi, 'startAutoRename');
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

      sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm = jest.fn().mockClear();

      autoRenameCancelledSubject.next({});

      expect(sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
    });

    describe('autoRenameCompleted$', () => {
      it('should toggle the rename drawing form when auto rename completed', () => {
        const sharedGraphicalTakeoffApi = TestBed.inject(SharedGraphicalTakeoffApi);
        const autoRenameCompletedSubject = new Subject<any>();
        const autoRenameApi = TestBed.inject(AutoRenameApi);
        autoRenameApi.autoRenameCompleted$ = autoRenameCompletedSubject.asObservable();
        createComponent();
        sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm = jest.fn().mockClear();

        autoRenameCompletedSubject.next({});

        expect(sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm).toHaveBeenCalledTimes(1);
      });

      it('should load renamed drawings when auto rename completed', () => {
        estimatesApi.selectedEstimateId$ = of('estimate-id-1');
        const drawingsFacade = TestBed.inject(DrawingsFacade);
        jest.spyOn(drawingsFacade, 'loadAll');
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
        jest.spyOn(autoRenameApi, 'snapshotTaken');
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
          expect.objectContaining({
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

  describe('mep-split-window-drawing router-outlet', () => {
    it('should have router-outlet with name=mep-split-window-drawing', () => {
      createComponent();

      const compiled = fixture.nativeElement;
      expect(compiled.querySelector('router-outlet[name="mep-split-window-drawing"]')).toBeTruthy();
    });
  });

  describe('onDrawingComparePanelCancelled', () => {
    it('should close the drawing compare panel and call processCommand if toolbarClicked is false ', () => {
      createComponent();
      component.isDrawingComparePanelOpen = true;

      jest.spyOn(component, 'processCommand');

      component.onDrawingComparePanelCancelled(false);

      expect(component.processCommand).toHaveBeenCalledWith({
        id: 'canvasDrawingCompare',
        type: TOOL_TYPE.custom,
        command: COMMAND.drawingCompare,
        category: TOOL_CATEGORY.drawing,
        executeImmediately: true,
        name: 'canvas.drawingCompare',
        svgIcon: '/assets/estimation/images/drawing_compare.svg',
        enabled: true,
        state: false,
        commandArgs: false
      });
      expect(component.isDrawingComparePanelOpen).toBe(false);
    });
  });
});
