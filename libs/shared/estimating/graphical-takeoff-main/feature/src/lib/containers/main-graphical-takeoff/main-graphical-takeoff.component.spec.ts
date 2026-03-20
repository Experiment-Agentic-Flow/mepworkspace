import { Directive, Input, provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush, tick } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { ManageAnnotationLayerComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { PopupType, Style, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AdderElevationPaneComponent,
  AnnotationFiltersPanelComponent,
  AnnotationFlyoutComponent,
  AnnotationPropertiesComponent,
  CanvasAlertComponent,
  CreateWorkspacePopupComponent,
  DebugToolsPanelComponent,
  ScalesService,
} from '@hcworkspace/shared/estimating/annotations/feature';
import {
  AnnotationGroup,
  AnnotationGroupType,
  CountTakeoffAnnotation,
  DetachedMessage,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AutoRenameDrawingsContainerComponent } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutoCountContainerComponent } from '@hcworkspace/shared/estimating/autocount/feature';
import {
  AutocountContext,
  AutocountContextType,
  PatternSearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingCompareSetupContainerComponent } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { NOT_SET_SCALE_ID, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';
import { ViewsPanelComponent } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  DrawingTabComponent,
  FoundScaleAiNotificationComponent,
  RenameDrawingPopupComponent,
  SearchTextPopupComponent,
} from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing, RenameDrawingContext } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import {
  SharedGraphicalTakeoffApi,
  SharedGraphicalTakeoffFeatures,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasManager,
  LinkedViewService,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  AddEndpointComponent,
  AddImageComponent,
  AutoBranchingRouteSelectorComponent,
  CalibrateScalePaneComponent,
  CanvasComponent,
  CanvasLayoutComponent,
  CanvasNavigationToolbarComponent,
  CanvasWorkflowToolbarComponent,
  DrawingsListPanelComponent,
  GraphicalTakeoffKeyboardShortcutConfig,
  HoverPanelComponent,
  IsoQuantityPopupComponent,
  KeyboardShortcutData,
  KeyboardShortcutsComponent,
  MainGraphicalTakeoffToolbarComponent,
  TakeoffInProgressComponent,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  CanvasTool,
  CanvasToolSource,
  CanvasTooltipInfo,
  LeftCanvasPanelContext,
  LeftCanvasPanelType,
  MultiPageRunInfo,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { MeasurementSummaryComponent } from '@hcworkspace/shared/estimating/measurements/feature';
import { SymbolPointsApi } from '@hcworkspace/shared/estimating/symbol-points/api';
import { SymbolPointCreateComponent } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import {
  DxPopupTestDoubleComponent,
  DxTemplateTestDoubleDirective,
  DxoPositionTestDoubleComponent,
} from '@hcworkspace/shared/testing/devextreme/test-double/util';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { AutoSelectDirective } from '@hcworkspace/shared/user-interface/auto-select';
import {
  MepInfographicComponent,
  SharedUserInterfaceMepInfographicModule,
} from '@hcworkspace/shared/user-interface/mep-infographic';
import { SliderPanelComponent } from '@hcworkspace/shared/user-interface/mep-slider-panel';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { Store } from '@ngrx/store';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { Message, MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, EMPTY, Observable, Subject, firstValueFrom, of } from 'rxjs';
import { MainGraphicalTakeoffSnackbarComponent } from '../../components/main-graphical-takeoff-snackbar/main-graphical-takeoff-snackbar.component';
import { MainGraphicalTakeoffComponent } from './main-graphical-takeoff.component';

describe('MainGraphicalTakeoffComponent', () => {
  let annotationLayersApi: AnnotationLayersApi;
  let annotationsApi: AnnotationsApi;
  let annotationsFacade: AnnotationsFacade;
  let authenticateApi: AuthenticateApi;
  let autocountApi: AutocountApi;
  let canvasManager: CanvasManager;
  let drawingsApi: DrawingsApi;
  let estimatesApi: EstimatesApi;
  let keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig;
  let linkedViewService: LinkedViewService;
  let measurementApi: MeasurementsApi;
  let multiWindowService: MultiWindowService;
  let scalesService: ScalesService;
  let sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let stylesFacade: StylesFacade;
  let symbolPointsApi: SymbolPointsApi;
  let toastService: MepToastService;

  beforeEach(() => {
    sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
      get takeoffEditingDisabled() {
        return signal(false);
      },
      selectAnnotationsByTakeoffIds: jest.fn(),
      setCanvasTool: jest.fn(),
      setSplitMode: jest.fn(),
      setMergeMode: jest.fn(),
      toggleLeftCanvasPanel: jest.fn(),
      setRightCanvasPanel: jest.fn(),
      closeRightCanvasPanel: jest.fn(),
      cancelRun: jest.fn(),
      cancelSelectEndpointMode: jest.fn(),
      cancelCreateEndpointOnDrawing: jest.fn(),
      isSelectingEndpointOnDrawing: signal(false),
      isCreatingEndpointOnDrawing: signal(false),
      canvasTool: signal<CanvasTool>(undefined),
      get splitMode() {
        return signal(undefined);
      },
      get mergeMode() {
        return signal(undefined);
      },
      get canvasTool$() {
        return of(undefined);
      },
      get loadedDrawingId$() {
        return of(undefined);
      },
      get areAnnotationsHidden$() {
        return of(false);
      },
      get areAnnotationsHidden() {
        return signal(false);
      },
      get multiPageRunInfo$() {
        return EMPTY;
      },
      get isMultiPageRunInProgress$() {
        return EMPTY;
      },
      get isMultiPageRunInProgress() {
        return signal(false);
      },
      get leftCanvasPanelContext() {
        return signal({ type: LeftCanvasPanelType.None });
      },
      get rightCanvasPanelData() {
        return signal(undefined);
      },
    });

    estimatesApi = MockService(EstimatesApi, {
      selectedEstimate$: EMPTY,
      selectedEstimateId$: EMPTY,
      selectedSubJob$: of(undefined),
    });

    annotationLayersApi = MockService(AnnotationLayersApi, {
      layers$: of([]),
      isManageLayersVisible$: of(false),
      toggleManageLayers: jest.fn(),
    });

    authenticateApi = MockService(AuthenticateApi, {
      userId$: EMPTY,
      userName$: EMPTY,
    });

    annotationsApi = MockService(AnnotationsApi, {
      currentAdderOrElevationValue$: of(null),
      updateCurrentAdderOrElevationValue(value) {},
      get annotationGroups$() {
        return of([]);
      },
      get filteredAnnotationGroups$() {
        return of([]);
      },
      get filterableAnnotationGroups$() {
        return of([]);
      },
      updateFilterTakeoffIds: () => {},
    });

    autocountApi = MockService(AutocountApi, {
      updateSelectedMatches: jest.fn(),
      drawPrimarySearch: jest.fn(),
      get activeContext$() {
        return of({ type: AutocountContextType.None } as AutocountContext);
      },
      activeContext: signal({ type: AutocountContextType.None } as AutocountContext),
      get activeContextRequiresCanvas$() {
        return of(false);
      },
    });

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

    linkedViewService = MockService(LinkedViewService, {
      get linkingProgress$() {
        return of(undefined);
      },
    });
    jest.spyOn(linkedViewService, 'getTemporaryLinksForDrawing').mockReturnValue([]);

    measurementApi = MockService(MeasurementsApi, {
      isSummaryOpen: signal(false),
      isSummaryDownloadInProgress: signal(false),
    });

    canvasManager = MockService(CanvasManager);
    spyOnAllFunctions(canvasManager);

    annotationsFacade = MockService(AnnotationsFacade, {
      annotationGroups$: of([]),
      currentAnnotation$: EMPTY,
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationGroups$: of([]),
      selectedAnnotationsAdderElevation: signal([]),
      selectedCircleAnnotations$: of([]),
    });
    spyOnAllFunctions(annotationsFacade);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      canvasTool: signal<CanvasTool>(undefined),
      canvasTooltip: signal<CanvasTooltipInfo>(null),
      isSelectingEndpointOnDrawing: signal<boolean>(false),
      isSearchTextVisible: signal<boolean>(false),
      toggleSearchText: jest.fn(),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      addersElevation: signal(true),
    });

    drawingsApi = MockService(DrawingsApi, {
      activeDrawingScale$: EMPTY,
      allActiveDrawings$: of([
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
      ] as Drawing[]),
      selectedDrawing$: of(drawing),
      get renameContext$() {
        return of<RenameDrawingContext>('none');
      },
      loadAll: jest.fn(),
      selectDrawing: jest.fn(),
      setScaleOnDrawing: jest.fn(),
      saveCalibratedDrawingScale: jest.fn(),
      setRenameDrawingContext: jest.fn(),
      scaleChange: jest.fn(),
    });

    toastService = MockService(MepToastService);
    spyOnAllFunctions(toastService);

    stylesFacade = MockService(StylesFacade, {
      jobStyles$: EMPTY,
      activePopupType$: of(PopupType.None),
      toggleCreateStyleDialog: () => {},
    });

    const drawingViewsApi = MockService(DrawingViewsApi, {
      allViews$: of([]),
      loaded$: EMPTY,
      loadViewsForEstimate: () => {},
    });

    symbolPointsApi = MockService(SymbolPointsApi);
    spyOnAllFunctions(symbolPointsApi);
    symbolPointsApi.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });

    keyboardShortcutConfig = MockService(GraphicalTakeoffKeyboardShortcutConfig, {
      cancelRun: { description: 'cancelRun' } as KeyboardShortcutData,
      copy: { description: 'copy' } as KeyboardShortcutData,
      paste: { description: 'paste' } as KeyboardShortcutData,
      undo: { description: 'undo' } as KeyboardShortcutData,
      disconnect: { description: 'disconnect' } as KeyboardShortcutData,
      uncount: { description: 'uncount' } as KeyboardShortcutData,
      togglePolarOverride: { description: 'togglePolarOverride' } as KeyboardShortcutData,
      autoCountSearch: { description: 'autoCountSearch' } as KeyboardShortcutData,
      addToRun: { description: 'addToRun' } as KeyboardShortcutData,
      nextDrawing: { description: 'nextDrawing' } as KeyboardShortcutData,
      previousDrawing: { description: 'previousDrawing' } as KeyboardShortcutData,
      previouslySelectedDrawing: { description: 'previouslySelectedDrawing' } as KeyboardShortcutData,
      nextSelectedDrawing: { description: 'nextSelectedDrawing' } as KeyboardShortcutData,
      openLayerSelector: { description: 'openLayerSelector' } as KeyboardShortcutData,
      openStyleSelector: { description: 'openStyleSelector' } as KeyboardShortcutData,
      toggleAddersAndElevations: { description: 'toggleAddersAndElevations' } as KeyboardShortcutData,
      manualRenameDrawing: { description: 'manualRenameDrawing' } as KeyboardShortcutData,
    });
    jest
      .spyOn(keyboardShortcutConfig, 'combineKeyboardShortcuts')
      .mockImplementation((shortcuts: KeyboardShortcutData[]) => {
        return {
          description: shortcuts.map((a) => a.description).join(' + '),
        } as KeyboardShortcutData;
      });
    @Directive({
      selector: '[mepSpinner]',
      standalone: false,
    })
    class MepSpinnerDirectiveStub {
      @Input() mepSpinner;
      @Input() mepSpinnerSize;
      @Input() mepSpinnerPosition;
    }

    TestBed.configureTestingModule({
      declarations: [
        DxoPositionTestDoubleComponent,
        DxPopupTestDoubleComponent,
        DxTemplateTestDoubleDirective,
        MainGraphicalTakeoffComponent,
        MepSpinnerDirectiveStub,
        MockComponent(AddEndpointComponent),
        MockComponent(AdderElevationPaneComponent),
        MockComponent(AddImageComponent),
        MockComponent(AnnotationFiltersPanelComponent),
        MockComponent(AnnotationFlyoutComponent),
        MockComponent(AnnotationPropertiesComponent),
        MockComponent(AutoBranchingRouteSelectorComponent),
        MockComponent(AutoCountContainerComponent),
        MockComponent(AutoRenameDrawingsContainerComponent),
        MockComponent(AutoBranchingRouteSelectorComponent),
        MockComponent(CalibrateScalePaneComponent),
        MockComponent(CanvasAlertComponent),
        MockComponent(CanvasComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(CanvasNavigationToolbarComponent),
        MockComponent(CanvasWorkflowToolbarComponent),
        MockComponent(CreateWorkspacePopupComponent),
        MockComponent(DebugToolsPanelComponent),
        MockComponent(DrawingCompareSetupContainerComponent),
        MockComponent(DrawingsListPanelComponent),
        MockComponent(DrawingTabComponent),
        MockComponent(FoundScaleAiNotificationComponent),
        MockComponent(HoverPanelComponent),
        MockComponent(IsoQuantityPopupComponent),
        MockComponent(KeyboardShortcutsComponent),
        MockComponent(MainGraphicalTakeoffToolbarComponent),
        MockComponent(ManageAnnotationLayerComponent),
        MockComponent(MeasurementSummaryComponent),
        MockComponent(MepInfographicComponent),
        MockComponent(SearchTextPopupComponent),
        MockComponent(RenameDrawingPopupComponent),
        MockComponent(SliderPanelComponent),
        MockComponent(SymbolPointCreateComponent),
        MockComponent(TakeoffInProgressComponent),
        MockComponent(ViewsPanelComponent),
        MockComponent(MainGraphicalTakeoffSnackbarComponent),
        MockDirective(AutoSelectDirective),
        MockDirective(SpinnerDirective),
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
        MockModule(SharedLegacyUiModule),
        RouterTestingModule,
        MockModule(SharedUserInterfaceMepInfographicModule),
        DxPopupTestDoubleComponent,
      ],
      providers: [
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: AutocountApi, useValue: autocountApi },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: DrawingViewsApi, useValue: drawingViewsApi },
        { provide: EstimatesApi, useValue: estimatesApi },
        { provide: GraphicalTakeoffKeyboardShortcutConfig, useValue: keyboardShortcutConfig },
        { provide: LinkedViewService, useValue: linkedViewService },
        { provide: MeasurementsApi, useValue: measurementApi },
        { provide: MepToastService, useValue: toastService },
        { provide: MultiWindowService, useValue: multiWindowService },
        { provide: ScalesService, useValue: scalesService },
        { provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: Store, useValue: { select: () => EMPTY, dispatch: () => {}, pipe: () => {} } },
        { provide: StylesFacade, useValue: stylesFacade },
        { provide: SymbolPointsApi, useValue: symbolPointsApi },
        provideZoneChangeDetection(),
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

    return component;
  }

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  describe('signal effects', () => {
    it('should set tool when symbolPoint context is set to drawing', () => {
      symbolPointsApi.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });

      createComponent();
      symbolPointsApi.activeContext.set({ type: SymbolPointContextType.drawing });
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.setCanvasTool).toHaveBeenCalledWith(
        {
          name: patternSearchToolName,
          source: CanvasToolSource.customSymbolPoint,
        },
        false
      );
    });

    it('should cancel tool when symbolPoint context is set to defining', () => {
      symbolPointsApi.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.drawing });

      createComponent();
      symbolPointsApi.activeContext.set({
        type: SymbolPointContextType.defining,
        area: {} as PatternSearchArea,
        sourcePngUrl: '',
      });
      fixture.detectChanges();

      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    it('should set isOpenAddImage = true when the tool name is image', () => {
      const toolSignal = signal({ name: AnnotationGroupType.arrow } as CanvasTool);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(toolSignal);

      createComponent();

      expect(component.isOpenAddImage).toBeFalse();

      toolSignal.set({ name: AnnotationGroupType.image } as CanvasTool);
      fixture.detectChanges();

      expect(component.isOpenAddImage).toBeTrue();
    });

    it('should set leftCanvasPanelTitleText based on leftCanvasPanelContext', () => {
      const leftCanvasPanelContextSignal = signal<LeftCanvasPanelContext>({ type: LeftCanvasPanelType.None });
      jest.spyOn(sharedGraphicalTakeoffApi, 'leftCanvasPanelContext').mockImplementation(leftCanvasPanelContextSignal);

      createComponent();

      expect(component.leftCanvasPanelTitleText()).toBeNull();

      leftCanvasPanelContextSignal.set({ type: LeftCanvasPanelType.Drawings });
      fixture.detectChanges();
      expect(component.leftCanvasPanelTitleText()).toBe('sharedAnnotations.drawingsPanel.drawings');

      leftCanvasPanelContextSignal.set({ type: LeftCanvasPanelType.AnnotationFilters });
      fixture.detectChanges();
      expect(component.leftCanvasPanelTitleText()).toBe('sharedAnnotations.filters.annotationFilters');

      leftCanvasPanelContextSignal.set({ type: LeftCanvasPanelType.Views });
      fixture.detectChanges();
      expect(component.leftCanvasPanelTitleText()).toBe('sharedAnnotations.views.views');

      leftCanvasPanelContextSignal.set({ type: LeftCanvasPanelType.Debug });
      fixture.detectChanges();
      expect(component.leftCanvasPanelTitleText()).toBe('Debug');
    });

    describe('right canvas panel', () => {
      it('should set the right canvas panel to manage layers when managing layers should be visible', () => {
        const isManageLayersVisible$ = new BehaviorSubject<boolean>(false);
        annotationLayersApi.isManageLayersVisible$ = isManageLayersVisible$;

        createComponent();

        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).not.toHaveBeenCalled();
        expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).toHaveBeenCalledWith('annotationLayers');

        (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mockReset();
        (sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock).mockReset();

        isManageLayersVisible$.next(true);
        fixture.detectChanges();

        expect(sharedGraphicalTakeoffApi.setRightCanvasPanel).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'annotationLayers',
            title: 'layersFeature.layerSection.manageLayer',
          })
        );
        expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).not.toHaveBeenCalled();

        const onClose = (sharedGraphicalTakeoffApi.setRightCanvasPanel as jest.Mock).mock.calls[0][0].onClose;
        onClose();
        expect(annotationLayersApi.toggleManageLayers).toHaveBeenCalled(); // should toggle manage layers if still active

        isManageLayersVisible$.next(false);
        (annotationLayersApi.toggleManageLayers as jest.Mock).mockReset();

        onClose();
        expect(annotationLayersApi.toggleManageLayers).not.toHaveBeenCalled(); // should not toggle manage layers if not active
      });
    });
  });

  describe('loadViewsForEstimate', () => {
    it('should load the views for the estimate on init', () => {
      const drawingViewsApi = TestBed.inject(DrawingViewsApi);
      jest.spyOn(drawingViewsApi, 'loadViewsForEstimate');
      createComponent();

      expect(drawingViewsApi.loadViewsForEstimate).toHaveBeenCalled();
    });
  });

  describe('resetAnnotations', () => {
    it('should reset annotations for the drawing if there is an active drawing on init', () => {
      drawingsApi.selectedDrawing$ = of({ id: '1234', isDigitalDrawing: true } as Drawing);
      jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing');

      createComponent();

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('1234');
    });

    it('should reset annotations and open scale select menu if drawing id changed', fakeAsync(() => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        isDigitalDrawing: true,
      } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawingSubject;

      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of('drawingId-2'));

      createComponent();
      jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing');
      jest.spyOn(component.mainToolbar, 'openScaleSelector').mockImplementation();
      component.isScaleSet = true;

      selectedDrawingSubject.next({ id: 'drawingId-2', isDigitalDrawing: true } as Drawing);
      tick(10);

      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-2');
      expect(component.mainToolbar.openScaleSelector).toHaveBeenCalled();
    }));

    it('should not reset annotations if legend changed but drawing id or scale did not change', () => {
      const scale = { id: 'scale-1' };
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1', scale } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing').mockClear();

      selectedDrawingSubject.next({ id: 'drawingId-1', scale, legend: { active: true } } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).not.toHaveBeenCalled();
    });

    it('should cancel run when scale changed and a scale was previously set', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress').mockReturnValue(false);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: { id: 'existing-scale-id' },
        scaleId: 'existing-scale-id',
      } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing').mockClear();

      selectedDrawingSubject.next({
        id: 'drawingId-1',
        scale: { id: 'test-scale-id' },
        scaleId: 'test-scale-id',
      } as Drawing);

      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    it('should not cancel run when scale changed, but no scale was previously set', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress').mockReturnValue(false);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawingId-1',
        scale: null,
        scaleId: NOT_SET_SCALE_ID,
      } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawingSubject;

      createComponent().ngOnInit();
      //should reset the cancelRun mock because it is called in the createComponent -> @effect when is set AutoCount activeContext
      (canvasManager.cancelRun as jest.Mock).mockClear();
      jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing').mockClear();

      selectedDrawingSubject.next({
        id: 'drawingId-1',
        scale: { id: 'test-scale-id' },
        scaleId: 'test-scale-id',
      } as Drawing);

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });

    it('should not cancel run when drawing is changed and multi-page run is in progress', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(of({} as MultiPageRunInfo));
      jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress').mockReturnValue(true);
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawingSubject;

      createComponent().ngOnInit();
      (annotationsFacade.loadAnnotationsForDrawing as jest.Mock).mockClear();
      //should reset the cancelRun mock because it is called in the createComponent -> @effect when is set AutoCount activeContext
      (canvasManager.cancelRun as jest.Mock).mockClear();

      selectedDrawingSubject.next({ id: 'drawingId-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledExactlyOnceWith('drawingId-2');

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });
  });

  it('activeDrawing$ should be drawingsFacade.selectedDrawing$', () => {
    // must be defined for use in template
    expect(createComponent().activeDrawing$).toBe(drawingsApi.selectedDrawing$);
  });

  it('takeoffEditingDisabled should have the same value as sharedGraphicalTakeoffApi.takeoffEditingDisabled', () => {
    // must be defined for use in template
    expect(createComponent().takeoffEditingDisabled()).toBe(sharedGraphicalTakeoffApi.takeoffEditingDisabled());
  });

  it('scales$ should be scaleService.scales$', () => {
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[
      { id: 'test', scaleType: ScaleType.NoScale },
      { id: 'test-1', scaleType: 'calibrated' },
    ]);
    jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress$', 'get').mockReturnValue(of(false));

    createComponent();

    component.scales$.subscribe((scales) => {
      expect(scales.length).toEqual(1);
    });
  });

  it('should not filter scales$ when activeDrawing is undefined', () => {
    drawingsApi.selectedDrawing$ = of(undefined);
    const groups = <any>[{ id: 'gid0' }, { id: 'gid1' }];
    annotationsFacade.annotationGroups$ = of(groups);
    scalesService.scales$ = of(<any>[{ id: 'test-1', scaleType: ScaleType.Calibrated }]);
    jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress$', 'get').mockReturnValue(of(false));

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
    jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress$', 'get').mockReturnValue(of(true));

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

  describe('graphicalTakeoffToolsDisabled$', () => {
    it('should emit true if there is no selected drawing', (done) => {
      drawingsApi.selectedDrawing$ = of(null);
      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of('test-drawing-id'));

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not digital', (done) => {
      drawingsApi.selectedDrawing$ = of({
        id: 'test-drawing-id',
        isDigitalDrawing: false,
      } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of('test-drawing-id'));

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if selected drawing is not loaded on canvas', (done) => {
      drawingsApi.selectedDrawing$ = of({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      sharedGraphicalTakeoffFacade.loadedDrawingId$ = of('not-test-drawing-id');

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if reviewing autocount on drawing', (done) => {
      drawingsApi.selectedDrawing$ = of({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of('test-drawing-id'));
      jest
        .spyOn(autocountApi, 'activeContext$', 'get')
        .mockReturnValue(of({ type: AutocountContextType.ReviewingOnDrawing }));

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });

    it('should emit true if adding missed autocount symbols', (done) => {
      drawingsApi.selectedDrawing$ = of({
        id: 'test-drawing-id',
        isDigitalDrawing: true,
        imagePath: 'test-svg-path',
        pngPath: 'test-png-path',
      } as Drawing);
      jest.spyOn(sharedGraphicalTakeoffApi, 'loadedDrawingId$', 'get').mockReturnValue(of('test-drawing-id'));

      jest
        .spyOn(autocountApi, 'activeContext$', 'get')
        .mockReturnValue(of({ type: AutocountContextType.AddingMissedSymbols, radius: 50 }));

      createComponent().graphicalTakeoffToolsDisabled$.subscribe((disabled) => {
        expect(disabled).toBe(true);
        done();
      });
    });
  });

  describe('created with defaults', () => {
    it('should not break if allActiveDrawings$ emits null', () => {
      drawingsApi.allActiveDrawings$ = of(null);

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
        drawingsApi.selectedDrawing$ = of(<any>{ scaleId: NOT_SET_SCALE_ID });

        createComponent();

        expect(component.isScaleSet).toBe(false);
      });
    });

    describe('canvas toolbar', () => {
      describe('onScaleChanged', () => {
        const mockScale1 = {
          drawingLength: 1,
          screenLength: 1,
          drawingUoM: { isMetric: false },
        } as Scale;
        const mockScale2 = {
          drawingLength: 2,
          screenLength: 1,
          drawingUoM: { isMetric: false },
        } as Scale;
        const mockDrawing = { id: 'drawing-1' } as Drawing;

        it('should call drawingsApi.scaleChange and update component properties', () => {
          const component = createComponent();
          component.activeDrawing = mockDrawing;
          const scaleData = { newScale: mockScale2, previousScale: mockScale1 };
          const expectedMultiplier = 2;

          component.onScaleChanged(scaleData);

          expect(drawingsApi.scaleChange).toHaveBeenCalledWith(mockScale2, mockDrawing, expectedMultiplier);
          expect(component.scaleMultiplier).toBe(expectedMultiplier);
          expect(component.isScaleSet).toBe(true);
        });

        it('should not update scaleMultiplier if it calculates to 1, but still call drawingsApi.scaleChange', () => {
          const component = createComponent();
          component.activeDrawing = mockDrawing;
          component.scaleMultiplier = 5;
          const scaleData = { newScale: mockScale1, previousScale: mockScale1 };

          component.onScaleChanged(scaleData);

          expect(component.scaleMultiplier).toBe(5);
          expect(drawingsApi.scaleChange).toHaveBeenCalledWith(mockScale1, mockDrawing, 1);
          expect(component.isScaleSet).toBe(true);
        });

        it('should not update scaleMultiplier if it calculates to Infinity, but still call drawingsApi.scaleChange', () => {
          const component = createComponent();
          component.activeDrawing = mockDrawing;
          component.scaleMultiplier = 5;
          const infiniteScale = { ...mockScale1, screenLength: 0 };
          const scaleData = { newScale: infiniteScale, previousScale: mockScale1 };

          component.onScaleChanged(scaleData);

          expect(component.scaleMultiplier).toBe(5);
          expect(drawingsApi.scaleChange).toHaveBeenCalledWith(infiniteScale, mockDrawing, Infinity);
          expect(component.isScaleSet).toBe(true);
        });
      });
    });

    describe('onCalibrateScaleChangeCancelled', () => {
      it('should call open scale selector from main toolbar', () => {
        createComponent();
        jest.spyOn(component.mainToolbar, 'openScaleSelector').mockImplementation();

        component.onCalibrateScaleChangeCancelled();

        expect(component.mainToolbar.openScaleSelector).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('load job styles in ngOnInit', () => {
    it('should load job styles when they are not loaded', fakeAsync(() => {
      stylesFacade.jobStyles$ = of([]);

      const estimate: Estimate = {
        id: 'id',
        name: 'estimateName',
        industry: Industry.Electrical,
      } as Estimate;
      estimatesApi.selectedEstimate$ = of(estimate);
      estimatesApi.selectedEstimateId$ = of(estimate.id);

      const loadJobStylesSpy = jest.spyOn(stylesFacade, 'loadJobStyles').mockImplementation();

      createComponent();

      flush();

      expect(loadJobStylesSpy).toHaveBeenCalledWith(estimate.id, estimate.industry);
    }));

    it('should load job styles when they are loaded for another job', fakeAsync(() => {
      stylesFacade.jobStyles$ = of([
        { id: '1', jobId: 'job-id', name: 'style-name-1' } as Style,
        { id: '2', jobId: 'job-id', name: 'style-name-2' } as Style,
      ]);
      const estimate: Estimate = {
        id: 'id',
        name: 'estimateName',
        industry: Industry.Electrical,
      } as Estimate;
      const estimatesApi = TestBed.inject(EstimatesApi);
      estimatesApi.selectedEstimate$ = of(estimate);
      estimatesApi.selectedEstimateId$ = of(estimate.id);

      const loadJobStylesSpy = jest.spyOn(stylesFacade, 'loadJobStyles').mockImplementation();

      createComponent();

      flush();

      expect(loadJobStylesSpy).toHaveBeenCalledWith(estimate.id, estimate.industry);
    }));

    it('should not load job styles when they are already loaded for the same job', fakeAsync(() => {
      stylesFacade.jobStyles$ = of([{ id: '1', jobId: 'job-id', name: 'style-name' } as Style]);
      estimatesApi.selectedEstimateId$ = of('job-id');

      const loadJobStylesSpy = jest.spyOn(stylesFacade, 'loadJobStyles').mockImplementation();

      createComponent();

      flush();

      expect(loadJobStylesSpy).not.toHaveBeenCalled();
    }));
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

  describe('isManualDrawingRenamePopupOpen', () => {
    it('should return true if the manual drawing rename popup is open', () => {
      const renameContext$ = new BehaviorSubject<RenameDrawingContext>('auto');
      jest.spyOn(drawingsApi, 'renameContext$', 'get').mockReturnValue(renameContext$);

      createComponent();
      expect(component.isManualDrawingRenamePopupOpen()).toBe(false);

      renameContext$.next('manual');
      expect(component.isManualDrawingRenamePopupOpen()).toBe(true);
    });
  });

  describe('filteredAnnotationGroups$', () => {
    it('should return empty array when annotations are hidden', (done) => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'areAnnotationsHidden$', 'get').mockReturnValue(of(true));
      jest.spyOn(annotationsApi, 'filteredAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            annotations: [{ groupType: AnnotationGroupType.areaTakeoff }],
          } as AnnotationGroup,
          {
            annotations: [{ groupType: AnnotationGroupType.rectangularWorkspace }],
          } as AnnotationGroup,
        ] as AnnotationGroup[])
      );
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawingId' } as Drawing);

      createComponent();

      component.filteredAnnotationGroups$.subscribe((filteredAnnotationGroups) => {
        expect(filteredAnnotationGroups).toEqual([]);
        done();
      });
    });

    it('should return the filtered annotations', (done) => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'areAnnotationsHidden$', 'get').mockReturnValue(of(false));
      jest.spyOn(annotationsApi, 'filteredAnnotationGroups$', 'get').mockReturnValue(
        of([
          {
            annotations: [{ groupType: AnnotationGroupType.areaTakeoff }],
          } as AnnotationGroup,
          {
            annotations: [{ groupType: AnnotationGroupType.rectangularWorkspace }],
          } as AnnotationGroup,
        ] as AnnotationGroup[])
      );
      drawingsApi.selectedDrawing$ = of({ id: 'test-drawingId' } as Drawing);

      createComponent();

      component.filteredAnnotationGroups$.subscribe((filteredAnnotationGroups) => {
        expect(filteredAnnotationGroups).toEqual([
          {
            annotations: [{ groupType: AnnotationGroupType.areaTakeoff }],
          } as AnnotationGroup,
          {
            annotations: [{ groupType: AnnotationGroupType.rectangularWorkspace }],
          } as AnnotationGroup,
        ] as AnnotationGroup[]);
        done();
      });
    });

    [AnnotationGroupType.rectangularWorkspace, AnnotationGroupType.polygonWorkspace].forEach((groupType) => {
      it('should only keep workspaces when reviewing autocount on drawing', (done) => {
        jest.spyOn(sharedGraphicalTakeoffApi, 'areAnnotationsHidden$', 'get').mockReturnValue(of(false));
        jest.spyOn(annotationsApi, 'filteredAnnotationGroups$', 'get').mockReturnValue(
          of([
            { annotations: [{ groupType }] } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.areaTakeoff }],
            } as AnnotationGroup,
          ] as AnnotationGroup[])
        );
        drawingsApi.selectedDrawing$ = of({ id: 'test-drawingId' } as Drawing);
        jest.spyOn(autocountApi, 'activeContextRequiresCanvas$', 'get').mockReturnValue(of(true));

        createComponent();

        component.filteredAnnotationGroups$.subscribe((filteredAnnotationGroups) => {
          expect(filteredAnnotationGroups).toEqual([
            { annotations: [{ groupType }] } as AnnotationGroup,
          ] as AnnotationGroup[]);
          done();
        });
      });
    });
  });

  describe('closeLeftCanvasPanel', () => {
    it(`should reset left canvas panel`, () => {
      createComponent();
      (sharedGraphicalTakeoffApi.toggleLeftCanvasPanel as jest.Mock).mockClear();

      component.closeLeftCanvasPanel();

      expect(sharedGraphicalTakeoffApi.toggleLeftCanvasPanel).toHaveBeenCalledExactlyOnceWith({
        type: LeftCanvasPanelType.None,
      });
    });
  });

  describe('closeRightCanvasPanel', () => {
    it(`should close right canvas panel`, () => {
      createComponent();
      (sharedGraphicalTakeoffApi.closeRightCanvasPanel as jest.Mock).mockClear();

      component.closeRightCanvasPanel();

      expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).toHaveBeenCalledWith();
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

      createComponent();
      jest.spyOn(component.mainToolbar, 'openScaleSelector').mockImplementation();

      component.onSelectedDrawingChanged(selectedDrawing);
      flush();

      expect(drawingsApi.selectDrawing).toHaveBeenCalled();
    }));

    it('should not cancel run if a linkedView run is in progress', () => {
      jest.spyOn(linkedViewService, 'isLinkingInProgress').mockReturnValue(true);
      createComponent();

      //should reset the cancelRun mock because it is called in the createComponent -> @effect when is set AutoCount activeContext
      (canvasManager.cancelRun as jest.Mock).mockClear();

      component.onSelectedDrawingChanged({});

      expect(canvasManager.cancelRun).not.toHaveBeenCalled();
    });

    it('should dispatch cancelRun when drawing is changed and MultiPageRunInProgress is not active', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(
        of({
          revisionId: 'some-id',
        } as MultiPageRunInfo)
      );
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({
        id: 'drawing-id',
        scale: { id: 'test-1' },
      } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawingSubject.asObservable();

      createComponent();

      fixture.detectChanges();
      selectedDrawingSubject.next({ id: 'new-drawing-id' } as Drawing);
      expect(canvasManager.cancelRun).toHaveBeenCalled();
    });

    describe('drawing changed', () => {
      it('should call closeLeftCanvasPanel for physical drawings if filter and views panel is open', () => {
        const selectedDrawing$ = new BehaviorSubject<Drawing>({
          id: 'drawing-id',
          isDigitalDrawing: true,
          name: 'digital-drawing',
        } as Drawing);
        drawingsApi.selectedDrawing$ = selectedDrawing$;

        jest
          .spyOn(sharedGraphicalTakeoffApi, 'leftCanvasPanelContext')
          .mockReturnValue({ type: LeftCanvasPanelType.AnnotationFilters });

        createComponent();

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
        drawingsApi.selectedDrawing$ = selectedDrawing$;

        jest
          .spyOn(sharedGraphicalTakeoffApi, 'leftCanvasPanelContext')
          .mockReturnValue({ type: LeftCanvasPanelType.AnnotationFilters });

        createComponent();

        jest.spyOn(component, 'closeLeftCanvasPanel');

        selectedDrawing$.next({ id: 'drawing-id2', isDigitalDrawing: true, name: 'digital-drawing2' } as Drawing);

        expect(component.closeLeftCanvasPanel).not.toHaveBeenCalled();
      });
    });
  });

  describe('isIsometricDrawingWithAnnotation$', () => {
    it('should only be true if the selected drawing has iso scale and there are annotations', async () => {
      const annotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([{ annotations: [{}] }] as AnnotationGroup[]);
      jest.spyOn(annotationsApi, 'annotationGroups$', 'get').mockReturnValue(annotationGroups$);

      const isoScale = { scaleType: ScaleType.NoScale } as Drawing['scale'];
      const selectedDrawing$ = new BehaviorSubject<Drawing>({ id: 'drawingId', scale: isoScale } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawing$;

      createComponent();
      expect(await firstValueFrom(component.isIsometricDrawingWithAnnotation$)).toBe(true);

      selectedDrawing$.next({ id: 'drawingId', scale: { scaleType: ScaleType.Metric } } as Drawing);
      expect(await firstValueFrom(component.isIsometricDrawingWithAnnotation$)).toBe(false);

      annotationGroups$.next([]);
      selectedDrawing$.next({ id: 'drawingId', scale: isoScale } as Drawing);
      expect(await firstValueFrom(component.isIsometricDrawingWithAnnotation$)).toBe(false);
    });
  });

  describe('multiPageRun', () => {
    beforeEach(() => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'isMultiPageRunInProgress$', 'get').mockReturnValue(of(false));
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(EMPTY);

      createComponent();

      (component as any).isMultiPageRunInProgress$ = of(false);
    });

    it('should toggle the drawing tab when multi-page run and drawing panel is not open', () => {
      const multiPageRunInfo$ = new Subject<MultiPageRunInfo>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(multiPageRunInfo$);

      createComponent();
      jest.spyOn(component.drawingTab, 'toggleMenu').mockImplementation();

      multiPageRunInfo$.next({} as MultiPageRunInfo);

      expect(component.drawingTab.toggleMenu).toHaveBeenCalled();
    });

    it('should not toggle the drawing tab when multi-page run and drawing panel is open', () => {
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'leftCanvasPanelContext')
        .mockImplementation(signal({ type: LeftCanvasPanelType.Drawings }));

      const multiPageRunInfo$ = new Subject<MultiPageRunInfo>();
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(multiPageRunInfo$);

      createComponent();
      jest.spyOn(component.drawingTab, 'toggleMenu').mockImplementation();

      multiPageRunInfo$.next({} as MultiPageRunInfo);

      expect(component.drawingTab.toggleMenu).not.toHaveBeenCalled();
    });
  });

  describe('create style modal', () => {
    it('should hide the modal on onCreateStyleCanceled', () => {
      jest.spyOn(stylesFacade, 'toggleCreateStyleDialog');
      createComponent().onCreateStyleCanceled();
      expect(stylesFacade.toggleCreateStyleDialog).toHaveBeenCalled();
    });

    it('should call isCreateStylePopupVisible$', (done) => {
      createComponent().isCreateStylePopupVisible$.subscribe((data) => {
        expect(data).toBeFalsy();
        done();
      });
    });
  });

  describe('cancelRun', () => {
    it('should cancel the run', () => {
      createComponent().cancelRun();

      expect(sharedGraphicalTakeoffApi.cancelRun).toHaveBeenCalledWith(false);
    });
  });

  describe('ngOnInit()', () => {
    it('should call sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds on init when takeoffIdToSelect has value', () => {
      fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      component.takeoffIdToSelect = new BehaviorSubject('3');
      fixture.detectChanges();

      expect(sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds).toHaveBeenCalledWith({ takeoffIds: ['3'] });
    });

    [undefined, null].forEach((takeoffId) => {
      it('should not call sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds on init when takeoffIdToSelect has no value', () => {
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
        multiWindowService.onMessage = jest
          .fn()
          .mockReturnValue(detachedMessageSubject.asObservable() as Observable<Message>);
      });

      describe('event = "annotationsUpdated"', () => {
        it('should reload annotations if activeDrawing == activeDrawing from secondary window', () => {
          jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing').mockClear();

          createComponent();
          detachedMessageSubject.next({
            data: { drawingId: 'mockDrawingId1' },
            event: 'annotationsUpdated',
          });

          expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('mockDrawingId1');
        });

        it('should NOT reload annotations if activeDrawing != activeDrawing from secondary window', () => {
          createComponent();
          jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing').mockClear();

          detachedMessageSubject.next({
            data: { drawingId: 'active-drawing-Id-from-secondary-window' },
            event: 'annotationsUpdated',
          });

          expect(annotationsFacade.loadAnnotationsForDrawing).not.toHaveBeenCalled();
        });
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

  describe('keyboardShortcutsDataSource', () => {
    it('should include keyboard shortcuts in order when enableAddersElevation$ is true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(true));

      createComponent();

      const keyboardShortcutsDataSource = component.keyboardShortcutsDataSource();

      expect(keyboardShortcutsDataSource).toEqual([
        keyboardShortcutConfig.cancelRun,
        keyboardShortcutConfig.copy,
        keyboardShortcutConfig.paste,
        keyboardShortcutConfig.undo,
        keyboardShortcutConfig.disconnect,
        keyboardShortcutConfig.uncount,
        { description: 'uncount + disconnect' } as KeyboardShortcutData,
        keyboardShortcutConfig.togglePolarOverride,
        { description: 'togglePolarOverride + uncount' } as KeyboardShortcutData,
        keyboardShortcutConfig.autoCountSearch,
        keyboardShortcutConfig.addToRun,
        keyboardShortcutConfig.nextDrawing,
        keyboardShortcutConfig.previousDrawing,
        keyboardShortcutConfig.previouslySelectedDrawing,
        keyboardShortcutConfig.nextSelectedDrawing,
        keyboardShortcutConfig.openLayerSelector,
        keyboardShortcutConfig.openStyleSelector,
        keyboardShortcutConfig.manualRenameDrawing,
        keyboardShortcutConfig.toggleAddersAndElevations,
      ]);
    });

    it('should not include toggleAddersAndElevations shortcuts when enableAddersElevation$ is false', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'addersElevation').mockImplementation(signal(false));

      createComponent();

      const keyboardShortcutsDataSource = component.keyboardShortcutsDataSource();

      expect(keyboardShortcutsDataSource).not.toContain(keyboardShortcutConfig.toggleAddersAndElevations);
    });
  });

  describe('onDestroy', () => {
    it('should close the right canvas panel when component is destroyed', () => {
      createComponent().ngOnDestroy();

      expect(sharedGraphicalTakeoffApi.closeRightCanvasPanel).toHaveBeenCalledWith();
    });

    it('should disconnect searchTextResizeObserver when component is destroyed', () => {
      createComponent();
      const mockDisconnect = jest.fn();
      (component as any).searchTextResizeObserver = { disconnect: mockDisconnect };

      component.ngOnDestroy();

      expect(mockDisconnect).toHaveBeenCalled();
    });

    it('should not throw when searchTextResizeObserver is null on destroy', () => {
      createComponent();
      (component as any).searchTextResizeObserver = null;

      expect(() => component.ngOnDestroy()).not.toThrow();
    });
  });

  describe('searchTextPopupLeft', () => {
    it('should start with a value of 0', () => {
      createComponent();

      expect(component.searchTextPopupLeft()).toBe(0);
    });
  });

  describe('ngAfterViewInit - ResizeObserver', () => {
    let mockResizeObserver: { observe: jest.Mock; disconnect: jest.Mock; callback: ResizeObserverCallback };
    let originalResizeObserver: typeof globalThis.ResizeObserver;

    beforeEach(() => {
      originalResizeObserver = globalThis.ResizeObserver;
      mockResizeObserver = { observe: jest.fn(), disconnect: jest.fn(), callback: null };
      globalThis.ResizeObserver = jest.fn().mockImplementation((cb: ResizeObserverCallback) => {
        mockResizeObserver.callback = cb;
        return mockResizeObserver;
      }) as any;
    });

    afterEach(() => {
      globalThis.ResizeObserver = originalResizeObserver;
    });

    it('should set up a ResizeObserver when the canvas layout element is found', () => {
      const mockCanvasEl = document.createElement('div');

      fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      jest.spyOn(fixture.nativeElement, 'querySelector').mockReturnValue(mockCanvasEl);
      fixture.detectChanges();

      expect(globalThis.ResizeObserver).toHaveBeenCalled();
      expect(mockResizeObserver.observe).toHaveBeenCalledWith(mockCanvasEl);
    });

    it('should not set up a ResizeObserver when canvas layout element is not found', () => {
      fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      jest.spyOn(fixture.nativeElement, 'querySelector').mockReturnValue(null);
      fixture.detectChanges();

      expect(mockResizeObserver.observe).not.toHaveBeenCalled();
    });

    it('should update searchTextPopupLeft based on toolbar button position minus canvas left offset', () => {
      const mockCanvasEl = document.createElement('div');
      jest.spyOn(mockCanvasEl, 'getBoundingClientRect').mockReturnValue({ left: 50 } as DOMRect);

      fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      jest.spyOn(fixture.nativeElement, 'querySelector').mockReturnValue(mockCanvasEl);
      fixture.detectChanges();

      jest.spyOn(component.mainToolbar, 'getSearchTextButtonRect').mockReturnValue({ left: 200 } as DOMRect);

      mockResizeObserver.callback([], null);

      expect(component.searchTextPopupLeft()).toBe(150); // 200 - 50
    });

    it('should not update searchTextPopupLeft when toolbar returns no button rect', () => {
      const mockCanvasEl = document.createElement('div');

      fixture = TestBed.createComponent(MainGraphicalTakeoffComponent);
      component = fixture.componentInstance;
      jest.spyOn(fixture.nativeElement, 'querySelector').mockReturnValue(mockCanvasEl);
      fixture.detectChanges();

      jest.spyOn(component.mainToolbar, 'getSearchTextButtonRect').mockReturnValue(null);

      mockResizeObserver.callback([], null);

      expect(component.searchTextPopupLeft()).toBe(0);
    });
  });

  describe('getScaleMultiplier', () => {
    it('should return null when scale is null', () => {
      createComponent();
      expect(component.getScaleMultiplier(null)).toBeNull();
    });

    it('should apply metric conversion factor when drawingUoM is metric', () => {
      createComponent();
      const metricScale = {
        drawingLength: 100,
        screenLength: 1,
        drawingUoM: { isMetric: true },
      } as Scale;
      const result = component.getScaleMultiplier(metricScale);
      const expectedMultiplier = (100 / 1 / 96) * 2.54;
      expect(result).toBeCloseTo(expectedMultiplier);
    });
  });
});
