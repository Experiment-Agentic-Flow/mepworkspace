import { provideZoneChangeDetection, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingScaleSelectComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing, RenameDrawingContext } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFeatures } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CanvasTool,
  scaleCalibrationToolName,
  ToolbarButtonData,
  ToolbarButtonDataGroup,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TextSearchApiService } from '@hcworkspace/shared/estimating/text-search/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of, Subject } from 'rxjs';
import { ScalesService } from '../../../../../../annotations/feature/src/lib/services/scales.service';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonsComponent } from '../toolbar-buttons/toolbar-buttons.component';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';
import { MainGraphicalTakeoffToolbarComponent } from './main-graphical-takeoff-toolbar.component';

describe('MainGraphicalTakeoffToolbarComponent', () => {
  let component: MainGraphicalTakeoffToolbarComponent;
  let fixture: ComponentFixture<MainGraphicalTakeoffToolbarComponent>;

  let featureFlagsApi: FeatureFlagsApi;
  let drawingCompareApi: DrawingCompareApi;
  let drawingsApi: DrawingsApi;
  let scalesService: ScalesService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures;
  let stateService: StateService;
  let textSearchApiService: TextSearchApiService;
  let toolbarButtonsConfig: ToolbarButtonsConfig;

  let scale: Scale;

  beforeEach(async () => {
    jest.resetAllMocks();

    scale = {
      drawingLength: 10.0,
      id: 'scale1',
      name: "1' = 10 feet",
      screenLength: 1.0,
      drawingUoM: {
        id: '57868145abcf3357ba547073',
        name: 'Feet',
        abbreviation: 'ft',
        isMetric: false,
      },
      screenUoM: {
        id: '5786b056abcf3357ba547080',
        name: 'Inches',
        abbreviation: 'In',
        isMetric: false,
      },
      scaleType: ScaleType.Imperial,
    };

    drawingsApi = MockService(DrawingsApi, {
      renameContext$: new BehaviorSubject('none' as RenameDrawingContext),
      activeDrawingScale$: new BehaviorSubject(null),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    drawingsApi = MockService(DrawingsApi, {
      renameContext$: new BehaviorSubject('none' as RenameDrawingContext),
      activeDrawingScale$: new BehaviorSubject(null),
    });

    scalesService = MockService(ScalesService, {
      selectedScale$: of(scale),
    });

    stateService = MockService(StateService, {
      setActiveLayer: jest.fn(),
      setActiveStyle: jest.fn(),
    });

    textSearchApiService = MockService(TextSearchApiService, {
      isSearchTextVisible: signal(false),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get takeoffEditingDisabled() {
        return signal(false);
      },
      openLayerSelector$: EMPTY,
      openStyleSelector$: EMPTY,
      get canvasTool$() {
        return of(undefined);
      },
      get pointText() {
        return signal(false);
      },
      get areAnnotationsHidden() {
        return signal(false);
      },
      get canvasTool() {
        return signal({} as CanvasTool);
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    sharedGraphicalTakeoffFeatures = MockService(SharedGraphicalTakeoffFeatures, {
      areaTool: signal(false),
      debugPanel: signal(false),
      autoBranching: signal(false),
    });

    toolbarButtonsConfig = MockService(ToolbarButtonsConfig, {
      rectangularWorkspace: { dataTestId: 'canvasRectangleWorkspace' } as ToolbarButtonData,
      polygonWorkspace: { dataTestId: 'canvasPolygonWorkspace' } as ToolbarButtonData,
      lengthTakeoff: { dataTestId: 'canvasToolLength' } as ToolbarButtonData,
      manualCountTakeoff: { dataTestId: 'canvasToolManualCount' } as ToolbarButtonData,
      areaTakeoff: { dataTestId: 'canvasToolArea' } as ToolbarButtonData,
      autoCount: { dataTestId: 'canvasToolAutoCount' } as ToolbarButtonData,
      measurementSummary: { dataTestId: 'canvasToolMeasurementSummary' } as ToolbarButtonData,
      downloadActiveDrawing: { dataTestId: 'canvasToolDownloadActiveDrawing' } as ToolbarButtonData,
      polygon: { dataTestId: 'canvasToolPolygon' } as ToolbarButtonData,
      rectangle: { dataTestId: 'canvasToolRectangle' } as ToolbarButtonData,
      circle: { dataTestId: 'canvasToolCircle' } as ToolbarButtonData,
      note: { dataTestId: 'canvasToolNote' } as ToolbarButtonData,
      arrow: { dataTestId: 'canvasToolArrow' } as ToolbarButtonData,
      lineHighlighter: { dataTestId: 'canvasToolLineHighlighter' } as ToolbarButtonData,
      freehandHighlighter: { dataTestId: 'canvasToolFreehandHighlighter' } as ToolbarButtonData,
      dimension: { dataTestId: 'canvasToolDimension' } as ToolbarButtonData,
      linkedView: { dataTestId: 'canvasToolLinkedView' } as ToolbarButtonData,
      image: { dataTestId: 'canvasToolImage' } as ToolbarButtonData,
      legend: { dataTestId: 'canvasToolLegend' } as ToolbarButtonData,
      toggleAnnotations: { dataTestId: 'canvasToolToggleAnnotations' } as ToolbarButtonData,
      pointText: { dataTestId: 'canvasToolPointText' } as ToolbarButtonData,
      searchText: { dataTestId: 'canvasToolSearchText' } as ToolbarButtonData,
      crosshair: { dataTestId: 'canvasToolCrosshair' } as ToolbarButtonData,
      polar: { dataTestId: 'canvasToolPolar' } as ToolbarButtonData,
      pathway: { dataTestId: 'canvasToolPathway' } as ToolbarButtonData,
      avoidanceArea: { dataTestId: 'canvasToolAvoidanceArea' } as ToolbarButtonData,
      autoBranching: { key: 'auto-branching-tools' } as ToolbarButtonDataGroup,
    });

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        MainGraphicalTakeoffToolbarComponent,
        MockComponent(DrawingScaleSelectComponent),
        MockComponent(LayerSelectorComponent),
        MockComponent(StyleSelectorComponent),
        MockComponent(ToolbarButtonsComponent),
      ],
      providers: [
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: ToolbarButtonsConfig, useValue: toolbarButtonsConfig },
        { provide: ScalesService, useValue: scalesService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: SharedGraphicalTakeoffFeatures, useValue: sharedGraphicalTakeoffFeatures },
        { provide: StateService, useValue: stateService },
        { provide: TextSearchApiService, useValue: textSearchApiService },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent(inputs: { activeDrawing?: Drawing; isScaleSelectorDisabled?: boolean } = {}) {
    fixture = TestBed.createComponent(MainGraphicalTakeoffToolbarComponent);
    component = fixture.componentInstance;
    if ('activeDrawing' in inputs) {
      fixture.componentRef.setInput('activeDrawing', inputs.activeDrawing);
    }
    if ('isScaleSelectorDisabled' in inputs) {
      fixture.componentRef.setInput('isScaleSelectorDisabled', inputs.isScaleSelectorDisabled);
    }
    fixture.detectChanges();
    return component;
  }

  it('should emit scaleChanged event when onScaleChanged() is called', () => {
    createComponent({
      activeDrawing: { scale: {} } as Drawing,
    });
    const scaleChangedSpy = jest.spyOn(component.scaleChanged, 'emit');
    component.onScaleChanged(null);
    fixture.detectChanges();

    expect(scaleChangedSpy).toHaveBeenCalled();
  });

  it('should set canvas tool as scale calibration with the active drawing', () => {
    createComponent({
      activeDrawing: { id: 'testId' } as Drawing,
    });
    component.onCalibrateClicked();
    fixture.detectChanges();

    expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
      {
        name: scaleCalibrationToolName,
        pendingCalibration: {
          drawingId: component.activeDrawing().id,
          scale: undefined,
        },
      },
      false
    );
  });

  it('should call scaleSelector.open when openScaleSelector() is called if isScaleSelectorDisabled is false', () => {
    createComponent({
      isScaleSelectorDisabled: false,
    });
    const scaleSpy = jest.spyOn(component.scaleSelector, 'open');
    component.openScaleSelector();
    fixture.detectChanges();

    expect(scaleSpy).toHaveBeenCalled();
  });

  it('should not call scaleSelector.open when openScaleSelector() is called if isScaleSelectorDisabled is true', () => {
    createComponent({
      isScaleSelectorDisabled: true,
    });
    const open = jest.spyOn(component.scaleSelector, 'open');

    component.openScaleSelector();

    expect(open).not.toHaveBeenCalled();
  });

  it('openStyleSelector should open StyleSelector', () => {
    const styleSelectorComponent = {
      openStyleSelector: jest.fn(),
    };

    const openStyleSelectorSubject = new Subject<any>();
    sharedGraphicalTakeoffFacade.openStyleSelector$ = openStyleSelectorSubject.asObservable();

    createComponent();
    component.styleSelector = styleSelectorComponent as any;

    openStyleSelectorSubject.next({});

    expect(styleSelectorComponent.openStyleSelector).toHaveBeenCalledTimes(1);
  });

  it('openLayerSelector should open LayerSelector', () => {
    const layerSelectorComponent = {
      openLayerSelector: jest.fn(),
    };

    const openLayerSelectorSubject = new Subject<any>();
    sharedGraphicalTakeoffFacade.openLayerSelector$ = openLayerSelectorSubject.asObservable();

    createComponent();
    component.layerSelector = layerSelectorComponent as any;

    openLayerSelectorSubject.next({});

    expect(layerSelectorComponent.openLayerSelector).toHaveBeenCalledTimes(1);
  });

  it('should define dataSource for workspace toolbar buttons', () => {
    createComponent();
    expect(component.workspacesButtonsDataSource).toEqual([
      toolbarButtonsConfig.rectangularWorkspace,
      toolbarButtonsConfig.polygonWorkspace,
    ]);
  });

  it('should define dataSource for nonTakeoff toolbar buttons', () => {
    createComponent();
    expect(component.nonTakeoffButtonsDataSource).toEqual([
      toolbarButtonsConfig.polygon,
      toolbarButtonsConfig.rectangle,
      toolbarButtonsConfig.circle,
      toolbarButtonsConfig.note,
      toolbarButtonsConfig.arrow,
      toolbarButtonsConfig.lineHighlighter,
      toolbarButtonsConfig.freehandHighlighter,
      toolbarButtonsConfig.pen,
      toolbarButtonsConfig.dimension,
      toolbarButtonsConfig.linkedView,
      toolbarButtonsConfig.image,
    ]);
  });

  it('should define dataSource for mode toolbar buttons', () => {
    createComponent();
    expect(component.modeButtonsDataSource()).toEqual([
      toolbarButtonsConfig.legend,
      toolbarButtonsConfig.toggleAnnotations,
      toolbarButtonsConfig.pointText,
      toolbarButtonsConfig.crosshair,
      toolbarButtonsConfig.polar,
    ]);
  });

  it('should define dataSource for mode toolbar buttons with search text when enabled', () => {
    jest
      .spyOn(featureFlagsApi, 'getFlagStatus')
      .mockImplementation((flag) => signal(flag === 'TruEst_LC_2DCanvas_TextSearch'));

    createComponent();
    expect(component.modeButtonsDataSource()).toEqual([
      toolbarButtonsConfig.legend,
      toolbarButtonsConfig.toggleAnnotations,
      toolbarButtonsConfig.pointText,
      toolbarButtonsConfig.searchText,
      toolbarButtonsConfig.crosshair,
      toolbarButtonsConfig.polar,
    ]);
  });

  it('should define dataSource for drawingUtilitySettings toolbar buttons', () => {
    createComponent();
    expect(component.drawingUtilitySettingsDataSource).toEqual([
      toolbarButtonsConfig.measurementSummary,
      toolbarButtonsConfig.downloadActiveDrawing,
    ]);
  });

  describe('setActiveLayerAndStyle', () => {
    it('should set active layer by id', () => {
      const stateService = TestBed.inject(StateService);
      const layer = { id: 'layer-id', metadata: { styleReferenceId: '1' } } as LayerNode;

      createComponent().setActiveLayerAndStyle(layer);
      expect(stateService.setActiveLayer).toHaveBeenCalledWith('layer-id');
    });

    it('should set style id if defined', () => {
      const stateService = TestBed.inject(StateService);
      const layer = { id: 'layer-id', metadata: { styleReferenceId: 'style-id' } } as LayerNode;

      createComponent().setActiveLayerAndStyle(layer);
      expect(stateService.setActiveStyle).toHaveBeenCalledWith('style-id');
    });

    it('should not set style id if null', () => {
      const stateService = TestBed.inject(StateService);
      const layer = { id: '1', metadata: { styleReferenceId: null } } as LayerNode;

      createComponent().setActiveLayerAndStyle(layer);
      expect(stateService.setActiveStyle).not.toHaveBeenCalled();
    });
  });

  describe('takeoffButtonsDataSource', () => {
    it('should add areaTakeoff button to the beginning of the dataSource if enableAreaTool is true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'areaTool').mockImplementation(signal(true));

      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.areaTakeoff,
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should add autoCount button to the end of the dataSource if enableAutoCountTool is true', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => signal(flag === 'TruEst_LC_AutoCount'));

      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
        toolbarButtonsConfig.autoCount,
      ]);
    });

    it('should not add areaTakeoff button to the beginning of the dataSource if enableAreaTool is false', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'areaTool').mockImplementation(signal(false));

      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should not add autoCount button to the end of the dataSource if enableAutoCountTool is false', () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => signal(flag !== 'TruEst_LC_AutoCount'));

      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should add autoBranching button to the dataSource if enableAutoBranching is true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'autoBranching').mockImplementation(signal(true));

      createComponent();
      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.autoBranching,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should not add pathway button to the dataSource if enableAutoBranching is false', () => {
      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });
  });

  describe('debugButtonsDataSource', () => {
    it('should add debug button to the dataSource if enableDebugTool is true', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'debugPanel').mockImplementation(signal(true));

      createComponent();

      expect(component.debugButtonsDataSource()).toEqual([toolbarButtonsConfig.debug]);
    });

    it('should not add debug button to the dataSource if enableDebugTool is false', () => {
      jest.spyOn(sharedGraphicalTakeoffFeatures, 'areaTool').mockImplementation(signal(false));

      createComponent();

      expect(component.debugButtonsDataSource()).toEqual([]);
    });
  });

  describe('getSearchTextButtonRect', () => {
    it('should return the bounding rect of the search text button when found', () => {
      createComponent();
      const mockRect = { top: 10, left: 20 } as DOMRect;
      const mockBtn = { getBoundingClientRect: () => mockRect } as HTMLElement;
      jest.spyOn(fixture.nativeElement, 'querySelector').mockReturnValue(mockBtn);

      const result = component.getSearchTextButtonRect();

      expect(fixture.nativeElement.querySelector).toHaveBeenCalledWith('[data-test-id="canvasToolSearchText"]');
      expect(result).toBe(mockRect);
    });

    it('should return null when the search text button is not found', () => {
      createComponent();
      jest.spyOn(fixture.nativeElement, 'querySelector').mockReturnValue(null);

      const result = component.getSearchTextButtonRect();

      expect(result).toBeNull();
    });
  });
});
