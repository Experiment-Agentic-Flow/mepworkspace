import { SimpleChange, SimpleChanges } from '@angular/core';
import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { ActiveCanvasService, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND, CanvasCommand, CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { HotkeysService } from 'angular2-hotkeys';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ScalesService } from '../../../../../../annotations/feature/src/lib/services/scales.service';
import { StateService } from '../../application-services/state.service';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolsService } from '../../services/tools.service';
import { CanvasToolbarComponent } from '../canvas-toolbar/canvas-toolbar.component';
import { MainGraphicalTakeoffToolbarComponent } from './main-graphical-takeoff-toolbar.component';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

describe('MainGraphicalTakeoffToolbarComponent', () => {
  let component: MainGraphicalTakeoffToolbarComponent;
  let fixture: ComponentFixture<MainGraphicalTakeoffToolbarComponent>;
  const translocoServiceStub = {
    translateObject() {},
    config: {
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };
  let activeCanvasService: ActiveCanvasService;
  let drawingsFacade: DrawingsFacade;
  let legendProcessor: LegendProcessor;
  let toolsService: ToolsService;
  let scalesService: ScalesService;
  let stateService: StateService;

  let drawing: Drawing;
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

    drawing = {
      id: 'mockDrawingId1',
      name: 'MockSVGDrawing',
      src: '../../assets/testDrawings/testPlan.svg',
      scale: scale,
    } as Partial<Drawing> as Drawing;

    activeCanvasService = MockService(ActiveCanvasService, {
      annotationMode: new BehaviorSubject(MODES.select),
      activeTool$: new BehaviorSubject(undefined),
      polarMode$: EMPTY,
      isCrossHairEnabled$: EMPTY,
      toggleAnnotations$: EMPTY,
      pointText$: EMPTY,
      takeoffEditingDisabled$: of(false),
      drawingCompareMode$: EMPTY,
    });
    spyOnAllFunctions(activeCanvasService);

    drawingsFacade = MockService(DrawingsFacade, {
      loaded$: of(true),
      allDrawingScales$: of([]),
      activeDrawingScale$: EMPTY,
      selectedDrawing$: of(drawing),
      selectedScale$: of(scale),
      suggestedScale$: of({}),
      allDrawings$: EMPTY,
    });
    spyOnAllFunctions(drawingsFacade);

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    scalesService = MockService(ScalesService, {
      selectedScale$: of(scale),
    });

    stateService = MockService(StateService, {
      featureSaveOverlays$: of(false),
      selectedDrawing$: of(drawing),
      setActiveLayer: jasmine.createSpy('stateService.setActiveLayer'),
      setActiveStyle: jasmine.createSpy('stateService.setActiveStyle'),
    });

    toolsService = MockService(ToolsService);
    spyOnAllFunctions(toolsService);
    (toolsService.getWorkspaceTools as jasmine.Spy).and.returnValue([
      { id: 'workspace-tool1', tool: { name: 'workspaceTool1Name' } } as CanvasCommand,
      { id: 'workspace-tool2', tool: { name: 'workspaceTool2Name' } } as CanvasCommand,
    ]);
    (toolsService.getTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'takeoff-tool' } as CanvasCommand]);
    (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([{ id: 'non-takeoff-tool' } as CanvasCommand]);
    (toolsService.getModeTools as jasmine.Spy).and.returnValue([{ id: 'mode-tool' } as CanvasCommand]);
    (toolsService.getDrawingTools as jasmine.Spy).and.returnValue([{ id: 'drawing-tool' } as CanvasCommand]);
    (toolsService.getDebugTools as jasmine.Spy).and.returnValue([{ id: 'debug-tool' } as CanvasCommand]);
    (toolsService.getShortcutTools as jasmine.Spy).and.returnValue([{ id: 'shortcut-tool' } as CanvasCommand]);

    await TestBed.configureTestingModule({
      imports: [FormsModule, NgSelectModule],
      declarations: [
        MainGraphicalTakeoffToolbarComponent,
        MockComponent(CanvasToolbarComponent),
        MockComponent(LayerSelectorComponent),
        MockComponent(StyleSelectorComponent),
      ],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: DrawingsFacade, useValue: drawingsFacade },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: ToolsService, useValue: toolsService },
        { provide: HotkeysService, useFactory: () => ({ add: () => {} }) },
        { provide: ScalesService, useValue: scalesService },
        { provide: Store, useFactory: () => ({ select: () => of(), dispatch: () => {}, pipe: () => {} }) },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(MainGraphicalTakeoffToolbarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });

  it('should initialize component', () => {
    expect(createComponent().shortcutToolsReadOnlyExceptCommands).toEqual([
      COMMAND.nextDrawing,
      COMMAND.previousDrawing,
    ]);
  });

  it('should initialize tools', () => {
    createComponent();

    expect(component.workspaceTools).toEqual([
      { id: 'workspace-tool1', tool: { name: 'workspaceTool1Name' }, enabled: true, state: false } as CanvasCommand,
      { id: 'workspace-tool2', tool: { name: 'workspaceTool2Name' }, enabled: true, state: false } as CanvasCommand,
    ]);
    expect(component.takeoffTools).toEqual([{ id: 'takeoff-tool' } as CanvasCommand]);
    expect(component.nonTakeoffTools).toEqual([{ id: 'non-takeoff-tool' } as CanvasCommand]);
    expect(component.modeTools).toEqual([{ id: 'mode-tool' } as CanvasCommand]);
    expect(component.drawingTools).toEqual([{ id: 'drawing-tool' } as CanvasCommand]);
    expect(component.debugTools).toEqual([{ id: 'debug-tool' } as CanvasCommand]);
    expect(component.shortcutTools).toEqual([{ id: 'shortcut-tool' } as CanvasCommand]);
  });

  it("should set workspace tools's state based on active tool", () => {
    const activeTool$ = new BehaviorSubject<CanvasTool>(undefined);
    activeCanvasService.activeTool$ = activeTool$;

    createComponent();

    const workspaceTool1 = component.workspaceTools[0];
    const workspaceTool2 = component.workspaceTools[1];

    expect(workspaceTool1.state).toBeFalse();
    expect(workspaceTool2.state).toBeFalse();

    activeTool$.next({ name: 'workspaceTool1Name' });

    expect(workspaceTool1.state).toBeTrue();
    expect(workspaceTool2.state).toBeFalse();

    activeTool$.next({ name: 'workspaceTool2Name' });

    expect(workspaceTool1.state).toBeFalse();
    expect(workspaceTool2.state).toBeTrue();
  });

  it('should emit toolSelected event when onToolSelected() is called', () => {
    createComponent();
    const toolsSelectedSpy = spyOn(component.toolSelected, 'emit');
    component.onToolSelected(null);
    fixture.detectChanges();

    expect(toolsSelectedSpy).toHaveBeenCalled();
  });

  it('should emit scaleChanged event when onScaleChanged() is called', () => {
    createComponent();
    const scaleChangedSpy = spyOn(component.scaleChanged, 'emit');
    component.activeDrawing = { scale: {} };
    component.onScaleChanged(null);
    fixture.detectChanges();

    expect(scaleChangedSpy).toHaveBeenCalled();
  });

  it('should open the scale dropdown by default when the scale is not set', fakeAsync(() => {
    scalesService.selectedScale$ = of(null);
    createComponent();
    const scaleSelectorDropDown: NgSelectComponent = component.scaleSelector;
    const scaleElementSpy = spyOn(scaleSelectorDropDown, 'open').and.callThrough();
    flush();
    fixture.detectChanges();
    expect(scaleElementSpy).toHaveBeenCalled();
  }));

  it('should not open the scale dropdown by default when the scale is set', fakeAsync(() => {
    createComponent();
    component._selectedScaleId = 'test-scale-1';
    const scaleSelectorDropDown: NgSelectComponent = component.scaleSelector;
    const scaleElementSpy = spyOn(scaleSelectorDropDown, 'open').and.callThrough();
    flush();
    fixture.detectChanges();
    expect(scaleElementSpy).not.toHaveBeenCalled();
  }));

  it('should emit calibrateClickedEvent event when onCalibrateClicked() is called and should call scaleSelector.close', () => {
    createComponent();
    const scaleSpy = spyOn(component.scaleSelector, 'close');
    const calibrateSpy = spyOn(component.calibrateClickedEvent, 'emit');
    component.onCalibrateClicked(null);
    fixture.detectChanges();

    expect(scaleSpy).toHaveBeenCalled();
    expect(calibrateSpy).toHaveBeenCalled();
  });

  it('should call scaleSelector.open when openScaleSelector() is called if isScaleSelectorDisabled is false', () => {
    createComponent();
    const scaleSpy = spyOn(component.scaleSelector, 'open');
    component.openScaleSelector();
    fixture.detectChanges();

    expect(scaleSpy).toHaveBeenCalled();
  });

  it('should not call scaleSelector.open when openScaleSelector() is called if isScaleSelectorDisabled is true', () => {
    createComponent();
    component.isScaleSelectorDisabled = true;
    component.openScaleSelector();
    fixture.detectChanges();

    expect(component.isScaleSelectorDisabled).toBe(true);
  });

  it('openStyleSelector should open StyleSelector', () => {
    const styleSelectorComponent = jasmine.createSpyObj('StyleSelectorComponent', ['openStyleSelector']);
    createComponent();
    component.styleSelector = styleSelectorComponent;
    component.openStyleSelector();
    fixture.detectChanges();

    expect(styleSelectorComponent.openStyleSelector).toHaveBeenCalledTimes(1);
  });

  it('openLayerSelector should open LayerSelector', () => {
    const layerSelectorComponent = jasmine.createSpyObj('LayerSelectorComponent', ['openLayerSelector']);
    createComponent();
    component.layerSelector = layerSelectorComponent;
    component.openLayerSelector();
    fixture.detectChanges();

    expect(layerSelectorComponent.openLayerSelector).toHaveBeenCalledTimes(1);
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

  describe('onScaleSelectorClosed', () => {
    it('should not be focused on input anymore after select a scale from dropdown', () => {
      createComponent();
      const blurSpy = spyOn(component.scaleSelector, 'blur');

      component.onScaleSelectorClosed();

      expect(blurSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('ngOnInit', () => {
    [false, true].forEach((takeoffEditingDisabled) => {
      it(`should ${
        takeoffEditingDisabled ? 'disable' : 'enable'
      } workspace tools and compare drawing tool if takeoffEditingDisabled$ = ${takeoffEditingDisabled}`, () => {
        const drawingCompareTool: CanvasCommand = {
          id: 'drawing-compare',
          command: COMMAND.drawingCompare,
        } as CanvasCommand;
        const otherTool: CanvasCommand = { id: 'other-tool', command: COMMAND.changeTool } as CanvasCommand;

        createComponent();
        component.drawingTools = [drawingCompareTool, otherTool];

        activeCanvasService.takeoffEditingDisabled$ = of(takeoffEditingDisabled);

        component.ngOnInit();

        component.workspaceTools.forEach((tool) => {
          expect(tool.enabled).toEqual(!takeoffEditingDisabled);
        });

        expect(drawingCompareTool.enabled).toEqual(!takeoffEditingDisabled);
        expect(otherTool.enabled).toBeFalsy();
        expect(component.takeoffEditingDisabled).toEqual(takeoffEditingDisabled);
      });
    });

    it('should set legend tool state based on whether legend is active for the selected drawing', () => {
      createComponent();
      const legendTool = { command: COMMAND.toggleLegend, state: false } as CanvasCommand;
      const differentTool = { command: COMMAND.togglePointText, state: false } as CanvasCommand;
      component.modeTools = [differentTool];

      const selectedDrawingSubject = new BehaviorSubject<Drawing>(null);
      stateService.selectedDrawing$ = selectedDrawingSubject;
      (legendProcessor.isLegendActive as jasmine.Spy).and.returnValue(false);

      // initial value should not affect a different tool
      component.ngOnInit();
      expect(differentTool.state).toBe(false);

      // a value should not affect a different tool
      selectedDrawingSubject.next({ id: 'test-drawing-id0' } as Drawing);
      expect(legendProcessor.isLegendActive).not.toHaveBeenCalled();
      expect(differentTool.state).toBe(false);

      component.modeTools.push(legendTool);
      selectedDrawingSubject.next({ id: 'test-drawing-id1' } as Drawing);
      expect(legendProcessor.isLegendActive).toHaveBeenCalledWith({ id: 'test-drawing-id1' } as Drawing);
      expect(legendTool.state).toBe(false);
      expect(differentTool.state).toBe(false);

      (legendProcessor.isLegendActive as jasmine.Spy).and.returnValue(true);
      selectedDrawingSubject.next({ id: 'test-drawing-id2' } as Drawing);
      expect(legendProcessor.isLegendActive).toHaveBeenCalledWith({ id: 'test-drawing-id2' } as Drawing);
      expect(legendTool.state).toBe(true);
      expect(differentTool.state).toBe(false);
    });

    it('should set _selectedScale for scalesService.selectedScale$', () => {
      createComponent();
      component._selectedScaleId = null;

      scalesService.selectedScale$ = of({ id: 'test-scale' } as Scale);

      component.ngOnInit();

      expect(component._selectedScaleId).toEqual('test-scale');
    });

    it('should set _selectedScale for scalesService.selectedScale$ is empty', () => {
      createComponent();
      component._selectedScaleId = null;
      scalesService.selectedScale$ = of(null);

      component.ngOnInit();

      expect(component._selectedScaleId).toEqual('');
    });

    it('should set _selectedScale when scalesService.selectedScale$ is changed', () => {
      createComponent();
      component._selectedScaleId = 'test-scale-1';
      scalesService.selectedScale$ = of({ id: 'test-scale-2' } as Scale);

      component.ngOnInit();

      expect(component._selectedScaleId).toEqual('test-scale-2');
    });

    it('should disable dimension tool if drawing scale is isometric', () => {
      scalesService.selectedScale$ = of({ scaleType: ScaleType.NoScale } as Scale);

      const dimensionTool: CanvasCommand = { tool: { name: AnnotationGroupType.dimension } } as CanvasCommand;
      createComponent();
      component.nonTakeoffTools.push(dimensionTool);

      component.ngOnInit();

      expect(dimensionTool.enabled).toBeFalse();
    });

    it('should enable dimension tool if drawing scale is not isometric', () => {
      scalesService.selectedScale$ = of({ scaleType: ScaleType.Imperial } as Scale);

      const dimensionTool: CanvasCommand = { tool: { name: AnnotationGroupType.dimension } } as CanvasCommand;
      createComponent();
      component.nonTakeoffTools.push(dimensionTool);

      component.ngOnInit();

      expect(dimensionTool.enabled).toEqual(true);
    });
  });

  describe('ngOnChange', () => {
    [true, false].forEach((testCase) => {
      it(`should change state = ${testCase} of toggleAutoCountResults tool when isAutoCountResultsEnabled = ${testCase}`, () => {
        const toggleAutoCountTool: CanvasCommand = { command: COMMAND.toggleAutoCountResults } as CanvasCommand;

        createComponent();
        component.takeoffTools = [toggleAutoCountTool];

        const changes: SimpleChanges = {
          isAutoCountResultsEnabled: new SimpleChange(false, testCase, false),
        };

        component.ngOnChanges(changes);

        expect(toggleAutoCountTool.state).toEqual(testCase);
      });
    });

    [true, false].forEach((testCase) => {
      it(`should change state = ${testCase} of toggleAutomateTakeoffPanel tool when isAutomateTakeoffPanelOpen = ${testCase}`, () => {
        const toggleAutomateTakeoffTool: CanvasCommand = {
          command: COMMAND.toggleAutomateTakeoffPanel,
        } as CanvasCommand;

        createComponent();
        component.takeoffTools = [toggleAutomateTakeoffTool];

        const changes: SimpleChanges = {
          isAutomateTakeoffPanelOpen: new SimpleChange(false, testCase, false),
        };

        component.ngOnChanges(changes);

        expect(toggleAutomateTakeoffTool.state).toEqual(testCase);
      });
    });

    [true, false].forEach((testCase) => {
      it(`should change state = ${testCase} of debug tool when isDebugToolsEnabled = ${testCase}`, () => {
        const debugTool: CanvasCommand = { command: COMMAND.toggleDebugTools } as CanvasCommand;

        createComponent();
        component.debugTools = [debugTool];

        const changes: SimpleChanges = {
          isDebugToolsEnabled: new SimpleChange(false, testCase, false),
        };

        component.ngOnChanges(changes);

        expect(debugTool.state).toEqual(testCase);
      });
    });

    [true, false].forEach((testCase) => {
      it(`should change state = ${testCase} of rename drawing tool when isRenameDrawingEnabled = ${testCase}`, () => {
        const renameDrawingTool: CanvasCommand = { command: COMMAND.renameCurrentDrawing } as CanvasCommand;

        createComponent();
        component.drawingTools = [renameDrawingTool];

        const changes: SimpleChanges = {
          isRenameDrawingEnabled: new SimpleChange(false, testCase, false),
        };

        component.ngOnChanges(changes);

        expect(renameDrawingTool.state).toEqual(testCase);
      });
    });
  });
});
