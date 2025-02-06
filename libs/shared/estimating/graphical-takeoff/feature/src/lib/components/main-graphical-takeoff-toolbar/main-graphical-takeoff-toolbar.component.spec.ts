import { signal } from '@angular/core';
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
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  COMMAND,
  CanvasCommand,
  CanvasTool,
  scaleCalibrationToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { ScalesService } from '../../../../../../annotations/feature/src/lib/services/scales.service';
import { FeatureFlags } from '../../../../../graphical-takeoff-flags';
import { StateService } from '../../application-services/state.service';
import { ToolsService } from '../../services/tools.service';
import { CanvasToolbarComponent } from '../canvas-toolbar/canvas-toolbar.component';
import { ToolbarButtonData, ToolbarButtonsComponent } from '../toolbar-buttons/toolbar-buttons.component';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';
import { MainGraphicalTakeoffToolbarComponent } from './main-graphical-takeoff-toolbar.component';

describe('MainGraphicalTakeoffToolbarComponent', () => {
  let component: MainGraphicalTakeoffToolbarComponent;
  let fixture: ComponentFixture<MainGraphicalTakeoffToolbarComponent>;

  let drawingCompareApi: DrawingCompareApi;
  let drawingsApi: DrawingsApi;
  let scalesService: ScalesService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;
  let toolsService: ToolsService;
  let toolbarButtonsConfig: ToolbarButtonsConfig;
  let featureFlagsApi: FeatureFlagsApi;

  let scale: Scale;

  beforeEach(async () => {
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

    drawingCompareApi = MockService(DrawingCompareApi, {
      get drawingCompareMode() {
        return signal(false);
      },
    });

    drawingsApi = MockService(DrawingsApi, {
      renameContext$: new BehaviorSubject('none' as RenameDrawingContext),
      activeDrawingScale$: new BehaviorSubject(null),
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    scalesService = MockService(ScalesService, {
      selectedScale$: of(scale),
    });

    stateService = MockService(StateService, {
      setActiveLayer: jest.fn(),
      setActiveStyle: jest.fn(),
      enableAreaTool$: of(false),
      enableAutoCountTool$: of(false),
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
      get polarMode() {
        return signal(false);
      },
      get isCrossHairEnabled() {
        return signal(false);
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

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    (toolsService.getDebugTools as jest.Mock).mockReturnValue([{ id: 'debug-tool' } as CanvasCommand]);

    toolbarButtonsConfig = MockService(ToolbarButtonsConfig, {
      rectangularWorkspace: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('rectangularWorkspace'),
        icon$: of({ svgSrc: 'rectangular-workspace.svg' }),
        dataTestId: 'canvasRectangleWorkspace',
      } as ToolbarButtonData,
      polygonWorkspace: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('polygonWorkspace'),
        icon$: of({ svgSrc: 'polygon-workspace.svg' }),
        dataTestId: 'canvasPolygonWorkspace',
      } as ToolbarButtonData,

      lengthTakeoff: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('lengthTakeoff'),
        icon$: of({ svgSrc: 'length.svg' }),
        dataTestId: 'canvasToolLength',
      } as ToolbarButtonData,

      manualCountTakeoff: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('manualCountTakeoff'),
        icon$: of({ svgSrc: 'manual-count.svg' }),
        dataTestId: 'canvasToolManualCount',
      } as ToolbarButtonData,

      areaTakeoff: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('areaTakeoff'),
        icon$: of({ svgSrc: 'area.svg' }),
        dataTestId: 'canvasToolArea',
      } as ToolbarButtonData,

      autoCount: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('autoCount'),
        icon$: of({ svgSrc: 'auto-count.svg' }),
        dataTestId: 'canvasToolAutoCount',
      } as ToolbarButtonData,

      drawingCompare: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('drawingCompare'),
        icon$: of({ svgSrc: 'drawingCompare.svg' }),
        dataTestId: 'canvasToolDrawingCompare',
      } as ToolbarButtonData,

      renameCurrentDrawing: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('renameCurrentDrawing'),
        icon$: of({ svgSrc: 'renameCurrentDrawing.svg' }),
        dataTestId: 'canvasToolRenameCurrentDrawing',
      } as ToolbarButtonData,

      measurementSummary: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('measurementSummary'),
        icon$: of({ svgSrc: 'measurementSummary.svg' }),
        dataTestId: 'canvasToolMeasurementSummary',
      } as ToolbarButtonData,

      downloadActiveDrawing: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('downloadActiveDrawing'),
        icon$: of({ svgSrc: 'downloadActiveDrawing.svg' }),
        dataTestId: 'canvasToolDownloadActiveDrawing',
      } as ToolbarButtonData,

      inAppMeasurementSummary: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('inAppMeasurementSummary'),
        icon$: of({ svgSrc: 'inAppMeasurementSummary.svg' }),
        dataTestId: 'canvasToolInAppMeasurementSummary',
      } as ToolbarButtonData,

      polygon: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('polygon'),
        icon$: of({ svgSrc: 'polygon.svg' }),
        dataTestId: 'canvasToolPolygon',
      } as ToolbarButtonData,

      rectangle: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('rectangle'),
        icon$: of({ svgSrc: 'rectangle.svg' }),
        dataTestId: 'canvasToolRectangle',
      } as ToolbarButtonData,

      circle: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('circle'),
        icon$: of({ svgSrc: 'circle.svg' }),
        dataTestId: 'canvasToolCircle',
      } as ToolbarButtonData,

      note: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('note'),
        icon$: of({ svgSrc: 'note.svg' }),
        dataTestId: 'canvasToolNote',
      } as ToolbarButtonData,

      arrow: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('arrow'),
        icon$: of({ svgSrc: 'arrow.svg' }),
        dataTestId: 'canvasToolArrow',
      } as ToolbarButtonData,

      lineHighlighter: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('lineHighlighter'),
        icon$: of({ svgSrc: 'lineHighlighter.svg' }),
        dataTestId: 'canvasToolLineHighlighter',
      } as ToolbarButtonData,

      freehandHighlighter: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('freehandHighlighter'),
        icon$: of({ svgSrc: 'freehandHighlighter.svg' }),
        dataTestId: 'canvasToolFreehandHighlighter',
      } as ToolbarButtonData,

      dimension: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('dimension'),
        icon$: of({ svgSrc: 'dimension.svg' }),
        dataTestId: 'canvasToolDimension',
      } as ToolbarButtonData,

      linkedView: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('linkedView'),
        icon$: of({ svgSrc: 'linkedView.svg' }),
        dataTestId: 'canvasToolLinkedView',
      } as ToolbarButtonData,

      image: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('image'),
        icon$: of({ svgSrc: 'image.svg' }),
        dataTestId: 'canvasToolImage',
      } as ToolbarButtonData,

      legend: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('legend'),
        icon$: of({ svgSrc: 'legend.svg' }),
        dataTestId: 'canvasToolLegend',
      } as ToolbarButtonData,

      toggleAnnotations: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('toggleAnnotations'),
        icon$: of({ svgSrc: 'toggleAnnotations.svg' }),
        dataTestId: 'canvasToolToggleAnnotations',
      } as ToolbarButtonData,

      pointText: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('pointText'),
        icon$: of({ svgSrc: 'pointText.svg' }),
        dataTestId: 'canvasToolPointText',
      } as ToolbarButtonData,

      crosshair: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('crosshair'),
        icon$: of({ svgSrc: 'crosshair.svg' }),
        dataTestId: 'canvasToolCrosshair',
      } as ToolbarButtonData,

      polar: {
        onClick: jest.fn(),
        isActive$: of(false),
        isDisabled$: of(false),
        tooltipText$: of('polar'),
        icon$: of({ svgSrc: 'polar.svg' }),
        dataTestId: 'canvasToolPolar',
      } as ToolbarButtonData,
    });

    await TestBed.configureTestingModule({
      imports: [FormsModule],
      declarations: [
        MainGraphicalTakeoffToolbarComponent,
        MockComponent(CanvasToolbarComponent),
        MockComponent(DrawingScaleSelectComponent),
        MockComponent(LayerSelectorComponent),
        MockComponent(StyleSelectorComponent),
        MockComponent(ToolbarButtonsComponent),
      ],
      providers: [
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: ToolbarButtonsConfig, useValue: toolbarButtonsConfig },
        { provide: ToolsService, useValue: toolsService },
        { provide: ScalesService, useValue: scalesService },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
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

  it('should initialize tools', () => {
    createComponent();

    expect(component.debugTools).toEqual([{ id: 'debug-tool' } as CanvasCommand]);
  });

  it('should emit toolSelected event when onToolSelected() is called', () => {
    createComponent();
    const toolsSelectedSpy = jest.spyOn(component.toolSelected, 'emit');
    component.onToolSelected(null);
    fixture.detectChanges();

    expect(toolsSelectedSpy).toHaveBeenCalled();
  });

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
      toolbarButtonsConfig.dimension,
      toolbarButtonsConfig.linkedView,
      toolbarButtonsConfig.image,
    ]);
  });

  it('should define dataSource for mode toolbar buttons', () => {
    createComponent();
    expect(component.modeButtonsDataSource).toEqual([
      toolbarButtonsConfig.legend,
      toolbarButtonsConfig.toggleAnnotations,
      toolbarButtonsConfig.pointText,
      toolbarButtonsConfig.crosshair,
      toolbarButtonsConfig.polar,
    ]);
  });

  it('should define dataSource for drawingUtilitySettings toolbar buttons', () => {
    createComponent();
    expect(component.drawingUtilitySettingsDataSource()).toEqual([
      toolbarButtonsConfig.drawingCompare,
      toolbarButtonsConfig.renameCurrentDrawing,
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

  [true, false].forEach((testCase) => {
    it(`should change state = ${testCase} of debug tool when isDebugToolsEnabled = ${testCase}`, () => {
      const debugTool = { command: COMMAND.toggleDebugTools } as CanvasCommand;
      (toolsService.getDebugTools as jest.Mock).mockReturnValue([debugTool]);

      createComponent();

      fixture.componentRef.setInput('isDebugToolsEnabled', testCase);
      fixture.detectChanges();

      expect(debugTool.state).toEqual(testCase);
    });
  });

  describe('takeoffButtonsDataSource', () => {
    it('should add areaTakeoff button to the beginning of the dataSource if enableAreaTool is true', () => {
      stateService.enableAreaTool$ = of(true);

      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.areaTakeoff,
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should add autoCount button to the end of the dataSource if enableAutoCountTool is true', () => {
      stateService.enableAutoCountTool$ = of(true);

      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
        toolbarButtonsConfig.autoCount,
      ]);
    });

    it('should not add areaTakeoff button to the beginning of the dataSource if enableAreaTool is false', () => {
      stateService.enableAreaTool$ = of(false);

      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should not add autoCount button to the end of the dataSource if enableAutoCountTool is false', () => {
      stateService.enableAutoCountTool$ = of(false);

      createComponent();

      expect(component.takeoffButtonsDataSource()).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });
  });

  describe('drawingUtilitySettingsDataSource', () => {
    it(`should add inAppMeasurementSummary button to the end of the dataSource and not add measurementSummary button into the the dataSource if ${FeatureFlags.LC_InAppMeasurementSummary} is true and ${FeatureFlags.LC_3dQuantityTakeoff} is false`, () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        return signal(flag !== FeatureFlags.LC_3dQuantityTakeoff);
      });

      createComponent();

      const drawingUtilitySettingsDataSource = component.drawingUtilitySettingsDataSource();

      expect(drawingUtilitySettingsDataSource).toEqual([
        toolbarButtonsConfig.drawingCompare,
        toolbarButtonsConfig.renameCurrentDrawing,
        toolbarButtonsConfig.inAppMeasurementSummary,
        toolbarButtonsConfig.downloadActiveDrawing,
      ]);
    });

    it(`should not add inAppMeasurementSummary button to the end of the dataSource if ${FeatureFlags.LC_InAppMeasurementSummary} is false and ${FeatureFlags.LC_3dQuantityTakeoff} is false`, () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockReturnValue(signal(false));

      createComponent();

      expect(component.drawingUtilitySettingsDataSource()).toEqual([
        toolbarButtonsConfig.drawingCompare,
        toolbarButtonsConfig.renameCurrentDrawing,
        toolbarButtonsConfig.measurementSummary,
        toolbarButtonsConfig.downloadActiveDrawing,
      ]);
    });

    it(`should add measurementSummary button into the the dataSource if ${FeatureFlags.LC_InAppMeasurementSummary} is false`, () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        return signal(flag !== FeatureFlags.LC_InAppMeasurementSummary);
      });

      createComponent();

      const drawingUtilitySettingsDataSource = component.drawingUtilitySettingsDataSource();

      expect(drawingUtilitySettingsDataSource).toEqual([
        toolbarButtonsConfig.drawingCompare,
        toolbarButtonsConfig.renameCurrentDrawing,
        toolbarButtonsConfig.measurementSummary,
        toolbarButtonsConfig.downloadActiveDrawing,
      ]);
    });

    it(`should add measurementSummary button into the the dataSource if ${FeatureFlags.LC_3dQuantityTakeoff} is true`, () => {
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((flag) => {
        return signal(true);
      });

      createComponent();

      const drawingUtilitySettingsDataSource = component.drawingUtilitySettingsDataSource();

      expect(drawingUtilitySettingsDataSource).toEqual([
        toolbarButtonsConfig.drawingCompare,
        toolbarButtonsConfig.renameCurrentDrawing,
        toolbarButtonsConfig.measurementSummary,
        toolbarButtonsConfig.downloadActiveDrawing,
      ]);
    });
  });
});
