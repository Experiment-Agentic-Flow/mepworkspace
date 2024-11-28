import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingScaleSelectComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing, RenameDrawingContext } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND, CanvasCommand, CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, Subject, of } from 'rxjs';
import { ScalesService } from '../../../../../../annotations/feature/src/lib/services/scales.service';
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
    (toolsService.getTakeoffTools as jest.Mock).mockReturnValue([{ id: 'takeoff-tool' } as CanvasCommand]);
    (toolsService.getNonTakeoffTools as jest.Mock).mockReturnValue([{ id: 'non-takeoff-tool' } as CanvasCommand]);
    (toolsService.getModeTools as jest.Mock).mockReturnValue([{ id: 'mode-tool' } as CanvasCommand]);
    (toolsService.getDrawingTools as jest.Mock).mockReturnValue([{ id: 'drawing-tool' } as CanvasCommand]);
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

    expect(component.takeoffTools).toEqual([{ id: 'takeoff-tool' } as CanvasCommand]);
    expect(component.nonTakeoffTools).toEqual([{ id: 'non-takeoff-tool' } as CanvasCommand]);
    expect(component.modeTools).toEqual([{ id: 'mode-tool' } as CanvasCommand]);
    expect(component.drawingTools).toEqual([{ id: 'drawing-tool' } as CanvasCommand]);
    expect(component.debugTools).toEqual([{ id: 'debug-tool' } as CanvasCommand]);
  });

  it('should set rename drawing tool state based on rename drawing context', () => {
    const renameContext$ = drawingsApi.renameContext$ as BehaviorSubject<RenameDrawingContext>;
    renameContext$.next('none');

    const renameDrawingTool = { command: COMMAND.renameCurrentDrawing } as CanvasCommand;
    (toolsService.getDrawingTools as jest.Mock).mockReturnValue([renameDrawingTool]);

    createComponent();

    // none
    expect(renameDrawingTool.state).toBeFalse();

    renameContext$.next('chooseManualOrAuto');
    expect(renameDrawingTool.state).toBeTrue();

    renameContext$.next('manual');
    expect(renameDrawingTool.state).toBeTrue();

    renameContext$.next('auto');
    expect(renameDrawingTool.state).toBeTrue();

    renameContext$.next('none');
    expect(renameDrawingTool.state).toBeFalse();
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

  it('should emit calibrateClickedEvent event when onCalibrateClicked() is called and should call scaleSelector.close', () => {
    createComponent({
      activeDrawing: { id: 'testId' } as Drawing,
    });
    component.onCalibrateClicked();
    fixture.detectChanges();

    expect(sharedGraphicalTakeoffFacade.setPendingCalibration).toHaveBeenCalledWith({
      drawingId: component.activeDrawing().id,
    });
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

  [false, true].forEach((takeoffEditingDisabled) => {
    it(`should ${
      takeoffEditingDisabled ? 'disable' : 'enable'
    } workspace tools and compare drawing tool if takeoffEditingDisabled = ${takeoffEditingDisabled}`, () => {
      const drawingCompareTool: CanvasCommand = {
        id: 'drawing-compare',
        command: COMMAND.drawingCompare,
      } as CanvasCommand;
      const otherTool: CanvasCommand = { id: 'other-tool', command: COMMAND.changeTool } as CanvasCommand;
      (toolsService.getDrawingTools as jest.Mock).mockReturnValue([drawingCompareTool, otherTool]);
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'takeoffEditingDisabled')
        .mockImplementation(signal(takeoffEditingDisabled));

      createComponent();

      expect(drawingCompareTool.enabled).toEqual(!takeoffEditingDisabled);
      expect(otherTool.enabled).toBeFalsy();
      expect(component.takeoffEditingDisabled()).toEqual(takeoffEditingDisabled);
    });
  });

  describe('ngOnInit', () => {
    it('should set legend tool state based on whether legend is active for the selected drawing', () => {
      const legendTool = { command: COMMAND.toggleLegend, state: false } as CanvasCommand;
      const differentTool = { command: COMMAND.togglePointText, state: false } as CanvasCommand;
      (toolsService.getModeTools as jest.Mock).mockReturnValue([legendTool, differentTool]);

      createComponent();

      // initial value should not affect a different tool
      expect(differentTool.state).toBe(false);

      // a value should not affect a different tool
      fixture.componentRef.setInput('activeDrawing', { id: 'test-drawing-id0' } as Drawing);
      fixture.detectChanges();
      expect(differentTool.state).toBe(false);

      component.modeTools.push(legendTool);
      fixture.componentRef.setInput('activeDrawing', { id: 'test-drawing-id1', legend: { active: false } } as Drawing);
      fixture.detectChanges();
      expect(legendTool.state).toBe(false);
      expect(differentTool.state).toBe(false);

      fixture.componentRef.setInput('activeDrawing', { id: 'test-drawing-id2', legend: { active: true } } as Drawing);
      fixture.detectChanges();
      expect(legendTool.state).toBe(true);
      expect(differentTool.state).toBe(false);
    });

    it('should disable dimension tool if drawing scale is isometric', () => {
      const dimensionTool: CanvasCommand = { tool: { name: AnnotationGroupType.dimension } } as CanvasCommand;
      (toolsService.getNonTakeoffTools as jest.Mock).mockReturnValue([dimensionTool]);

      createComponent({
        activeDrawing: { scale: { scaleType: ScaleType.NoScale } } as Drawing,
      });

      expect(dimensionTool.enabled).toBeFalse();
    });

    it('should disable dimension tool if drawing scale is not set', () => {
      const dimensionTool: CanvasCommand = { tool: { name: AnnotationGroupType.dimension } } as CanvasCommand;
      (toolsService.getNonTakeoffTools as jest.Mock).mockReturnValue([dimensionTool]);

      createComponent({
        activeDrawing: {} as Drawing,
      });

      expect(dimensionTool.enabled).toBeFalse();
    });

    it('should enable dimension tool if drawing scale is not isometric', () => {
      const dimensionTool: CanvasCommand = { tool: { name: AnnotationGroupType.dimension } } as CanvasCommand;
      (toolsService.getNonTakeoffTools as jest.Mock).mockReturnValue([dimensionTool]);

      createComponent({
        activeDrawing: { scale: { scaleType: ScaleType.Imperial } } as Drawing,
      });

      expect(dimensionTool.enabled).toBeTrue();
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

      expect(component.takeoffButtonsDataSource).toEqual([
        toolbarButtonsConfig.areaTakeoff,
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should add autoCount button to the end of the dataSource if enableAutoCountTool is true', () => {
      stateService.enableAutoCountTool$ = of(true);

      createComponent();

      expect(component.takeoffButtonsDataSource).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
        toolbarButtonsConfig.autoCount,
      ]);
    });

    it('should not add areaTakeoff button to the beginning of the dataSource if enableAreaTool is false', () => {
      stateService.enableAreaTool$ = of(false);

      createComponent();

      expect(component.takeoffButtonsDataSource).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });

    it('should not add autoCount button to the end of the dataSource if enableAutoCountTool is false', () => {
      stateService.enableAutoCountTool$ = of(false);

      createComponent();

      expect(component.takeoffButtonsDataSource).toEqual([
        toolbarButtonsConfig.lengthTakeoff,
        toolbarButtonsConfig.manualCountTakeoff,
      ]);
    });
  });
});
