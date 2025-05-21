import { Directive, Input, signal } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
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
  MultiDrawingLink,
  UngroupedAnnotation,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameDrawingsContainerComponent } from '@hcworkspace/shared/estimating/auto-rename/feature';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import { AutoCountContainerComponent } from '@hcworkspace/shared/estimating/autocount/feature';
import {
  AutocountContext,
  AutocountContextType,
  PatternSearchArea,
  SearchResult,
} from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingCompareSetupContainerComponent } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { NOT_SET_SCALE_ID, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';
import { ViewsPanelComponent } from '@hcworkspace/shared/estimating/drawing-views/feature';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  DrawingTabComponent,
  FoundScaleAiNotificationComponent,
  RenameDrawingPopupComponent,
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
  AddImageComponent,
  CalibrateScalePaneComponent,
  CanvasComponent,
  CanvasLayoutComponent,
  CanvasNavigationToolbarComponent,
  CanvasWorkflowToolbarComponent,
  DrawingCanvasSnackbarService,
  DrawingsListPanelComponent,
  GraphicalTakeoffKeyboardShortcutConfig,
  HoverPanelComponent,
  IsoQuantityPopupComponent,
  KeyboardShortcutData,
  KeyboardShortcutsComponent,
  MainGraphicalTakeoffToolbarComponent,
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
import {
  SharedUserInterfaceMepSnackbarModule,
  SnackbarComponent,
} from '@hcworkspace/shared/user-interface/mep-snackbar';
import { SpinnerDirective } from '@hcworkspace/shared/user-interface/mep-spinner';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { MockComponent, MockDirective, MockModule, MockService } from 'ng-mocks';
import { Message, MultiWindowModule, MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, EMPTY, Observable, Subject, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { MainGraphicalTakeoffComponent } from './main-graphical-takeoff.component';

describe('MainGraphicalTakeoffComponent', () => {
  let annotationLayersApi: AnnotationLayersApi;
  let annotationsApi: AnnotationsApi;
  let annotationSerializer: AnnotationSerializer;
  let annotationsFacade: AnnotationsFacade;
  let authenticateApi: AuthenticateApi;
  let autocountApi: AutocountApi;
  let autocountFacade: AutocountFacade;
  let canvasManager: CanvasManager;
  let drawingCanvasSnackbarService: DrawingCanvasSnackbarService;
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
    });

    annotationSerializer = MockService(AnnotationSerializer);
    spyOnAllFunctions(annotationSerializer);
    jest
      .spyOn(annotationSerializer, 'ungroup')
      .mockImplementation((group) => (group.annotations || []) as UngroupedAnnotation[]);

    autocountFacade = MockService(AutocountFacade, {
      activeContext$: of({ type: AutocountContextType.None } as AutocountContext),
      drawResults$: EMPTY,
      activeContextRequiresCanvas$: of(false),
      selectedSearchId$: EMPTY,
      selectedSearch$: of({ searchId: 'searchId', isAutomated: false } as SearchResult),
    });
    spyOnAllFunctions(autocountFacade);
    autocountFacade.activeContext = signal({ type: AutocountContextType.None } as AutocountContext);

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
        return of(LinkedViewStep.notStarted);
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
      isAnnotationScaleUpdated$: EMPTY,
      selectedAnnotationGroup$: EMPTY,
      selectedAnnotationGroups$: of([]),
      selectedAnnotationsAdderElevation$: EMPTY,
      selectedCircleAnnotations$: of([]),
    });
    spyOnAllFunctions(annotationsFacade);

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      canvasTool: signal<CanvasTool>(undefined),
      canvasTooltip: signal<CanvasTooltipInfo>(null),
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
      requestScaleChange: jest.fn(),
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

    drawingCanvasSnackbarService = MockService(DrawingCanvasSnackbarService);
    spyOnAllFunctions(drawingCanvasSnackbarService);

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
        MockComponent(AdderElevationPaneComponent),
        MockComponent(AnnotationFiltersPanelComponent),
        MockComponent(DrawingsListPanelComponent),
        MockComponent(ViewsPanelComponent),
        MockComponent(AnnotationFlyoutComponent),
        MockComponent(AnnotationPropertiesComponent),
        MockComponent(CalibrateScalePaneComponent),
        MockComponent(CanvasAlertComponent),
        MockComponent(CanvasComponent),
        MockComponent(CanvasLayoutComponent),
        MockComponent(DebugToolsPanelComponent),
        MockComponent(DrawingTabComponent),
        MockComponent(DrawingCompareSetupContainerComponent),
        MockComponent(CanvasNavigationToolbarComponent),
        MockComponent(CanvasWorkflowToolbarComponent),
        MockComponent(ManageAnnotationLayerComponent),
        MockComponent(HoverPanelComponent),
        MockComponent(MainGraphicalTakeoffToolbarComponent),
        MockComponent(MepInfographicComponent),
        MockComponent(RenameDrawingPopupComponent),
        MockComponent(SliderPanelComponent),
        MockDirective(AutoSelectDirective),
        MockDirective(SpinnerDirective),
        MockComponent(AutoRenameDrawingsContainerComponent),
        MockComponent(SnackbarComponent),
        MockComponent(SymbolPointCreateComponent),
        MockComponent(AddImageComponent),
        MockComponent(AutoCountContainerComponent),
        MockComponent(CalibrateScalePaneComponent),
        MockComponent(KeyboardShortcutsComponent),
        MockComponent(FoundScaleAiNotificationComponent),
        MockComponent(CreateWorkspacePopupComponent),
        MockComponent(MeasurementSummaryComponent),
        MockComponent(IsoQuantityPopupComponent),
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
        MockModule(SharedUserInterfaceMepSnackbarModule),
        MockModule(SharedUserInterfaceMepInfographicModule),
      ],
      providers: [
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AnnotationSerializer, useValue: annotationSerializer },
        { provide: AnnotationsFacade, useValue: annotationsFacade },
        { provide: AuthenticateApi, useValue: authenticateApi },
        { provide: AutocountApi, useValue: autocountApi },
        { provide: AutocountFacade, useValue: autocountFacade },
        { provide: CanvasManager, useValue: canvasManager },
        { provide: DrawingCanvasSnackbarService, useValue: drawingCanvasSnackbarService },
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
    it('should call drawingCanvasSnackbarService.toggleManageSymbolPoints when symbolPoint context is set to drawing', () => {
      symbolPointsApi.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.none });

      createComponent();

      const toggleManageSymbolPointsSpy = jest.spyOn(drawingCanvasSnackbarService, 'toggleManageSymbolPoints');

      symbolPointsApi.activeContext.set({ type: SymbolPointContextType.drawing });

      fixture.detectChanges();

      expect(canvasManager.cancelRun).toHaveBeenCalled();
      expect(toggleManageSymbolPointsSpy.mock.lastCall).toEqual([true]);
      expect(sharedGraphicalTakeoffApi.setCanvasTool).toHaveBeenCalledWith(
        {
          name: patternSearchToolName,
          source: CanvasToolSource.customSymbolPoint,
        },
        false
      );
    });

    it('should not call drawingCanvasSnackbarService.toggleManageSymbolPoints when symbolPoint context is set to defining', () => {
      symbolPointsApi.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.drawing });

      createComponent();
      const toggleManageSymbolPointsSpy = jest.spyOn(drawingCanvasSnackbarService, 'toggleManageSymbolPoints');

      symbolPointsApi.activeContext.set({
        type: SymbolPointContextType.defining,
        area: {} as PatternSearchArea,
        sourcePngUrl: '',
      });

      fixture.detectChanges();

      expect(canvasManager.cancelRun).toHaveBeenCalled();
      expect(toggleManageSymbolPointsSpy.mock.lastCall).toEqual([false]);
    });

    it('should call snackbarService.toggleAnnotationMerge with true when mergeMode is true', () => {
      const boolSignal = signal(false);
      jest.spyOn(sharedGraphicalTakeoffApi, 'mergeMode').mockImplementation(boolSignal);

      createComponent();

      boolSignal.set(true);
      jest.spyOn(sharedGraphicalTakeoffApi, 'mergeMode').mockImplementation(boolSignal);

      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAnnotationMerge).toHaveBeenCalledWith(true);
    });

    it('should call snackbarService.toggleAnnotationSplit with true when SplitMode is true', () => {
      let boolSignal = signal(false);
      jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockImplementation(boolSignal);

      createComponent();

      boolSignal.set(true);
      jest.spyOn(sharedGraphicalTakeoffApi, 'splitMode').mockImplementation(boolSignal);

      fixture.detectChanges();

      expect(drawingCanvasSnackbarService.toggleAnnotationSplit).toHaveBeenCalledWith(true);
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

    it('should reset annotations if drawing id changed', () => {
      const selectedDrawingSubject = new BehaviorSubject<Drawing>({ id: 'drawingId-1' } as Drawing);
      drawingsApi.selectedDrawing$ = selectedDrawingSubject;

      createComponent();
      jest.spyOn(annotationsFacade, 'loadAnnotationsForDrawing');

      selectedDrawingSubject.next({ id: 'drawingId-2' } as Drawing);
      expect(annotationsFacade.loadAnnotationsForDrawing).toHaveBeenCalledWith('drawingId-2');
    });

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
      autocountFacade.activeContext$ = of({ type: AutocountContextType.ReviewingOnDrawing });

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

  describe('linked view service linkingProgress$ 1', () => {
    it('should display the linked view next snackbar if linkingProgress$ is not notStarted', () => {
      jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.started));

      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewFirst).toHaveBeenCalledWith(true);
    });

    it('should NOT display the linked view next snackbar if linkingProgress$ is notStarted', () => {
      jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.notStarted));

      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewFirst).toHaveBeenCalledWith(false);
    });
  });

  describe('linked view service linkingProgress$ 2', () => {
    it('should display the linked view next snackbar if linkingProgress$ is not notStarted', () => {
      jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.started));

      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewFirst).toHaveBeenCalledWith(true);
    });

    it('should NOT display the linked view next snackbar if linkingProgress$ is notStarted', () => {
      jest.spyOn(linkedViewService, 'linkingProgress$', 'get').mockReturnValue(of(LinkedViewStep.notStarted));

      createComponent();

      expect(drawingCanvasSnackbarService.toggleLinkedViewSecond).toHaveBeenCalledWith(false);
    });
  });

  describe('onLinkedViewNextBtnClicked', () => {
    it('Should resume the linked view process ', () => {
      createComponent().onLinkedViewNextBtnClicked();

      expect(canvasManager.resumeActiveTool).toHaveBeenCalled();
    });
  });

  describe('onLinkedViewCancelled', () => {
    it('Should cancel the linked view run ', () => {
      jest.spyOn(linkedViewService, 'cancel');

      createComponent();
      component.onLinkedViewCancelled();

      expect(linkedViewService.cancel).toHaveBeenCalled();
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
        it('should call requestScaleChange from drawingApi', () => {
          createComponent();
          component.activeDrawing = <any>{ id: 'drawing1' };
          jest.spyOn(drawingsApi, 'requestScaleChange').mockClear();

          component.onScaleChanged(<any>{ id: 'test-scale' });

          expect(drawingsApi.requestScaleChange).toHaveBeenCalled();
        });
      });

      it('should emit scaleChanged when isAnnotationScaleUpdated$ emits a value on ngOnInit', () => {
        createComponent();
        const scaleChangedSpy = jest.spyOn(component.scaleChanged, 'emit').mockImplementation();
        component.scaleMultiplier = 2;

        annotationsFacade.isAnnotationScaleUpdated$ = of(true);
        component.ngOnInit();
        fixture.detectChanges();

        expect(scaleChangedSpy).toHaveBeenCalled();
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
        industry: DiscriminatorIndustry.Electrical,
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
        industry: DiscriminatorIndustry.Electrical,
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
      autocountFacade.activeContextRequiresCanvas$ = of(false);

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
      autocountFacade.activeContextRequiresCanvas$ = of(false);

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
        autocountFacade.activeContextRequiresCanvas$ = of(true);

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

    it('should isMultiPageRunDrawingChanged true when drawing changed', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(
        of({
          revisionId: 'some-id',
        } as MultiPageRunInfo)
      );
      const selectedDrawingSubject = new BehaviorSubject(<any>{ id: 'some-id' });
      drawingsApi.selectedDrawing$ = selectedDrawingSubject.asObservable();

      createComponent();

      selectedDrawingSubject.next(<any>{ id: 'new-drawing-id' });

      expect(component.isMultiPageRunDrawingChanged).toBeTruthy();
    });

    it('should isMultiPageRunDrawingChanged false when drawing changed and it is same as previous', () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(
        of({
          revisionId: 'drawing-id',
        } as MultiPageRunInfo)
      );
      drawingsApi.selectedDrawing$ = of(<any>{ id: 'drawing-id' });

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

  describe('onMergeModeCancelled', () => {
    it('should call cancelMerge', () => {
      createComponent();

      component.onMergeModeCancelled();

      expect(sharedGraphicalTakeoffApi.setMergeMode).toHaveBeenCalledWith(false);
    });
  });

  describe('onSplitModeCancelled', () => {
    it('should call the cancelSplit method to cancel the split operation', () => {
      createComponent();

      component.onSplitModeCancelled();

      expect(sharedGraphicalTakeoffApi.setSplitMode).toHaveBeenCalledWith(false);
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

    it(`should display multiPageRun select snackbar when drawing has not changed`, () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(
        of({
          revisionId: 'mockDrawingId1',
        } as MultiPageRunInfo)
      );

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`should display multiPageRun in progress snackbar when drawing has changed to one with a set scale`, () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(
        of({
          revisionId: 'drawing-id-test',
        } as MultiPageRunInfo)
      );
      drawingsApi.selectedDrawing$ = of(<any>{ scaleId: 'test' });

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`should display multiPageRun no scale snackbar when drawing has changed to one without a set scale`, () => {
      jest
        .spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get')
        .mockReturnValue(of({ revisionId: 'drawing-id-test' } as MultiPageRunInfo));
      drawingsApi.selectedDrawing$ = of(<any>{ scaleId: NOT_SET_SCALE_ID });

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(true);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
    });

    it(`should hide all multiPageRun snackbars when multi page run is not in progress`, () => {
      jest.spyOn(sharedGraphicalTakeoffApi, 'multiPageRunInfo$', 'get').mockReturnValue(of(null));

      createComponent();

      expect(drawingCanvasSnackbarService.toggleMultiPageRunSelect).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunInProgress).toHaveBeenCalledWith(false);
      expect(drawingCanvasSnackbarService.toggleMultiPageRunNoScale).toHaveBeenCalledWith(false);
    });

    it(`onMultiPageRunCancelled should cancel run`, () => {
      createComponent().onMultiPageRunCancelled();
      expect(canvasManager.cancelRun).toHaveBeenCalledWith(false);
    });

    describe('toggleHoverPanel', () => {
      it('should display hover panel and set hoverInfo when display=true and groupType is not linkedView', fakeAsync(() => {
        drawingsApi.allActiveDrawings$ = <any>of([{ id: 'drawingId', name: 'drawing name' }]);

        const canvasTooltip = signal<CanvasTooltipInfo>(null);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

        createComponent();

        const multiDrawingLink: MultiDrawingLink = {
          linkRevisionId: 'drawingId',
          allCounts: [],
          linkDrawingName: 'drawing name',
          linkGroupId: 'groupId',
          linkPointId: 'pointId',
          thisDrawingName: 'this drawing name',
          thisRevisionId: 'thisRevisionId',
        };

        const canvasTooltipInfo: CanvasTooltipInfo = {
          coords: new fabric.Point(1, 1),
          display: true,
          groupType: AnnotationGroupType.lengthTakeoff,
          multiDrawingLink,
        };

        canvasTooltip.set(canvasTooltipInfo);
        fixture.detectChanges();

        expect(component.hoverInfo).toEqual([{ linkData: { drawingId: 'drawingId' }, title: 'drawing name' }]);
        expect(component.displayHoverPanel).toBeTruthy();
      }));

      it('should display hover panel and set hoverInfo when display=true and groupType is linkedView', fakeAsync(() => {
        drawingsApi.allActiveDrawings$ = of([{ id: 'drawingId', name: 'drawing name' }]) as any;

        const canvasTooltip = signal<CanvasTooltipInfo>(null);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

        createComponent();

        const canvasTooltipInfo: CanvasTooltipInfo = {
          coords: new fabric.Point(1, 1),
          display: true,
          groupType: AnnotationGroupType.linkedView,
          linkedView: {
            linkedViewPartnerDrawingId: 'drawingId',
            linkedViewPartnerGroupId: 'groupId',
            viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
            linkedViewUseRadius: false,
          },
        };

        canvasTooltip.set(canvasTooltipInfo);
        fixture.detectChanges();

        expect(component.hoverInfo).toEqual(
          expect.objectContaining([
            {
              linkData: { drawingId: 'drawingId', viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 } },
              title: 'drawing name',
            },
          ])
        );
        expect(component.displayHoverPanel).toBeTruthy();
      }));

      it('should hide hover panel and clear hoverInfo when canvas tooltip is null', fakeAsync(() => {
        const canvasTooltip = signal<CanvasTooltipInfo>(null);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);
        createComponent();

        expect(component.hoverInfo).toBe(null);
        expect(component.displayHoverPanel).toBeFalsy();
      }));

      it('should not set hoverInfo when multiDrawingLink is not set', () => {
        const canvasTooltip = signal<CanvasTooltipInfo>(null);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);
        createComponent();

        const canvasTooltipInfo: CanvasTooltipInfo = {
          coords: new fabric.Point(1, 1),
          display: true,
          groupType: AnnotationGroupType.lengthTakeoff,
          multiDrawingLink: null,
        };

        canvasTooltip.set(canvasTooltipInfo);
        fixture.detectChanges();

        expect(component.hoverInfo).toBeArrayOfSize(0);
      });

      it('should not set hoverInfo when drawing list is empty', () => {
        drawingsApi.allActiveDrawings$ = of([]);
        const canvasTooltip = signal<CanvasTooltipInfo>(null);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);
        createComponent();

        const canvasTooltipInfo: CanvasTooltipInfo = {
          coords: new fabric.Point(1, 1),
          display: true,
          groupType: AnnotationGroupType.lengthTakeoff,
          multiDrawingLink: {
            linkRevisionId: 'drawingId',
            allCounts: [],
            linkDrawingName: 'drawing name',
            linkGroupId: 'groupId',
            linkPointId: 'pointId',
            thisDrawingName: 'this drawing name',
            thisRevisionId: 'thisRevisionId',
          },
        };

        canvasTooltip.set(canvasTooltipInfo);
        fixture.detectChanges();

        expect(component.hoverInfo).toBeArrayOfSize(0);
      });

      it('should set secondary multidrawing link hover info when intermediary point exists', () => {
        drawingsApi.allActiveDrawings$ = <any>of([
          { id: 'drawingId1', name: 'drawing name 1' },
          { id: 'drawingId2', name: 'drawing name 2' },
          { id: 'drawingId3', name: 'drawing name 3' },
        ]);

        const canvasTooltip = signal<CanvasTooltipInfo>(null);
        jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTooltip').mockImplementation(canvasTooltip);

        jest.spyOn(annotationsApi, 'filteredAnnotationGroups$', 'get').mockReturnValue(
          of([
            {
              annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId1' }],
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId1' }],
            },
            {
              annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId2' }],
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId3' }],
            } as AnnotationGroup,
            {
              annotations: [{ groupType: AnnotationGroupType.manualCountTakeoff, groupId: 'groupId3' }],
            } as AnnotationGroup,
          ] as AnnotationGroup[])
        );

        createComponent();

        const multiDrawingLink: MultiDrawingLink = {
          linkRevisionId: 'drawingId1',
          allCounts: [
            {
              revisionId: 'drawingId1',
              groupId: 'groupId1',
              count: 1,
              linkPointId: 'pointId1',
              drawingName: 'drawing name 1',
              length: 1,
              segment: 1,
            },
            {
              revisionId: 'drawingId2',
              groupId: 'groupId2',
              count: 1,
              linkPointId: 'pointId2',
              drawingName: 'drawing name 2',
              length: 1,
              segment: 1,
            },
            {
              revisionId: 'drawingId3',
              groupId: 'groupId3',
              count: 1,
              linkPointId: 'pointId3',
              drawingName: 'drawing name 3',
              length: 1,
              segment: 1,
            },
          ],
          linkDrawingName: 'drawing name',
          linkGroupId: 'groupId',
          linkPointId: 'pointId',
          thisDrawingName: 'drawing name 2',
          thisRevisionId: 'drawingId2',
        };

        const canvasTooltipInfo: CanvasTooltipInfo = {
          coords: new fabric.Point(1, 1),
          display: true,
          groupType: AnnotationGroupType.lengthTakeoff,
          multiDrawingLink,
        };

        canvasTooltip.set(canvasTooltipInfo);
        fixture.detectChanges();

        expect(component.hoverInfo).toEqual([
          { linkData: { drawingId: 'drawingId1' }, title: 'drawing name 1' },
          { linkData: { drawingId: 'drawingId3' }, title: 'drawing name 3' },
        ]);
      });
    });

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

  describe('onHoverPanelEvent', () => {
    it('should call changeDrawing with the drawingId', () => {
      createComponent();
      const data = { drawingId: '1' };
      const changeSpy = jest.spyOn(component, 'changeDrawing');

      component.onHoverPanelEvent(data);

      expect(changeSpy).toHaveBeenCalledWith(data.drawingId);
    });

    it('should call sharedGraphicalTakeoffFacade.setNextDrawingViewport with next drawing viewport', () => {
      createComponent();
      const data = {
        drawingId: '1',
        viewport: { a: 1, b: 2, c: 3, d: 4, tx: 5, ty: 6 },
      };

      component.onHoverPanelEvent(data);

      expect(sharedGraphicalTakeoffFacade.setNextDrawingViewport).toHaveBeenCalledExactlyOnceWith({
        drawingId: data.drawingId,
        viewport: data.viewport,
      });
    });
  });

  describe('hasVisibleAnnotations$', () => {
    it('should emit true if there is at least one annotation that is not hidden', async () => {
      const filteredAnnotationGroups$ = new BehaviorSubject<AnnotationGroup[]>([]);
      jest.spyOn(sharedGraphicalTakeoffApi, 'areAnnotationsHidden$', 'get').mockReturnValue(of(false));
      jest.spyOn(annotationsApi, 'filteredAnnotationGroups$', 'get').mockReturnValue(filteredAnnotationGroups$);

      createComponent();
      expect(await firstValueFrom(component.hasVisibleAnnotations$)).toEqual(false);

      filteredAnnotationGroups$.next([
        {
          annotations: [{ id: '1', hidden: true }],
        },
      ] as AnnotationGroup[]);
      expect(await firstValueFrom(component.hasVisibleAnnotations$)).toEqual(false);

      filteredAnnotationGroups$.next([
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

    it('should call isCreateStylePopupVisible$', (done) => {
      createComponent().isCreateStylePopupVisible$.subscribe((data) => {
        expect(data).toBeFalsy();
        done();
      });
    });
  });

  describe('onManageSymbolPointsCancelled', () => {
    it('should set symbol point context to none', () => {
      createComponent();
      symbolPointsApi.activeContext = signal<SymbolPointContext>({ type: SymbolPointContextType.drawing });

      component.onManageSymbolPointsCancelled();

      expect(symbolPointsApi.activeContext()).toEqual({ type: SymbolPointContextType.none });
    });
  });

  describe('ngOnInit()', () => {
    it('should ensure all snackbars are hidden', () => {
      createComponent();

      expect(drawingCanvasSnackbarService.hideAllSnackbars).toHaveBeenCalled();
    });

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
  });
});
