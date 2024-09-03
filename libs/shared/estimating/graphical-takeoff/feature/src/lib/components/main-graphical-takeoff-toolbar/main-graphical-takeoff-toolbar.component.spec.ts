import { ComponentFixture, TestBed, fakeAsync, flush } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { LayerSelectorComponent } from '@hcworkspace/shared/estimating/annotation-layers/feature';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StyleSelectorComponent } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  DETECTED_SCALE_NAME_NOT_FOUND,
  Drawing,
  RenameDrawingContext,
} from '@hcworkspace/shared/estimating/drawings/model';
import { ActiveCanvasService, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { COMMAND, CanvasCommand, CanvasTool } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { NgSelectComponent, NgSelectModule } from '@ng-select/ng-select';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DxTooltipModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ScalesService } from '../../../../../../annotations/feature/src/lib/services/scales.service';
import { StateService } from '../../application-services/state.service';
import { LegendProcessor } from '../../services/legend.processor';
import { ToolsService } from '../../services/tools.service';
import { CanvasToolbarComponent } from '../canvas-toolbar/canvas-toolbar.component';
import { MainGraphicalTakeoffToolbarComponent } from './main-graphical-takeoff-toolbar.component';

describe('MainGraphicalTakeoffToolbarComponent', () => {
  let component: MainGraphicalTakeoffToolbarComponent;
  let fixture: ComponentFixture<MainGraphicalTakeoffToolbarComponent>;

  let activeCanvasService: ActiveCanvasService;
  let drawingsApi: DrawingsApi;
  let legendProcessor: LegendProcessor;
  let scalesService: ScalesService;
  let stateService: StateService;
  let toolsService: ToolsService;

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

    drawingsApi = MockService(DrawingsApi, {
      renameContext$: new BehaviorSubject('none' as RenameDrawingContext),
      activeDrawingScale$: new BehaviorSubject(null),
    });

    legendProcessor = MockService(LegendProcessor);
    spyOnAllFunctions(legendProcessor);

    scalesService = MockService(ScalesService, {
      selectedScale$: of(scale),
    });

    stateService = MockService(StateService, {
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
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        FormsModule,
        NgSelectModule,
        MockModule(DxTooltipModule),
      ],
      declarations: [
        MainGraphicalTakeoffToolbarComponent,
        MockComponent(CanvasToolbarComponent),
        MockComponent(LayerSelectorComponent),
        MockComponent(StyleSelectorComponent),
      ],
      providers: [
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: LegendProcessor, useValue: legendProcessor },
        { provide: ToolsService, useValue: toolsService },
        { provide: ScalesService, useValue: scalesService },
        { provide: StateService, useFactory: () => stateService },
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

  it('should initialize shortcutToolsReadOnlyExceptCommands', () => {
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

  describe('isDetectedScaleInUse', () => {
    it('should return true if detected scale is in use', () => {
      createComponent({
        activeDrawing: { scale: { name: 'detected-scale' }, detectedScaleName: 'detected-scale' } as Drawing,
      });
      expect(component.isDetectedScaleInUse()).toBeTrue();
    });

    it('should return false if detected scale is not in use', () => {
      createComponent({
        activeDrawing: { scale: { name: 'not-detected-scale' }, detectedScaleName: 'detected-scale' } as Drawing,
      });
      expect(component.isDetectedScaleInUse()).toBeFalse();
    });
  });

  describe('isDetectedScaleNotFound', () => {
    it('should return true if scale detection ran but no scale was found', () => {
      createComponent({
        activeDrawing: { detectedScaleName: DETECTED_SCALE_NAME_NOT_FOUND } as Drawing,
      });
      expect(component.isDetectedScaleNotFound()).toBeTrue();
    });

    it('should return false if scale detection did not run', () => {
      createComponent({
        activeDrawing: { detectedScaleName: undefined } as Drawing,
      });
      expect(component.isDetectedScaleInUse()).toBeFalse();
    });
  });

  it('should set rename drawing tool state based on rename drawing context', () => {
    const renameContext$ = drawingsApi.renameContext$ as BehaviorSubject<RenameDrawingContext>;
    renameContext$.next('none');

    const renameDrawingTool = { command: COMMAND.renameCurrentDrawing } as CanvasCommand;
    (toolsService.getDrawingTools as jasmine.Spy).and.returnValue([renameDrawingTool]);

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
    createComponent({
      activeDrawing: { scale: {} } as Drawing,
    });
    const scaleChangedSpy = spyOn(component.scaleChanged, 'emit');
    component.onScaleChanged(null);
    fixture.detectChanges();

    expect(scaleChangedSpy).toHaveBeenCalled();
  });

  it('should not open the scale dropdown by default when the scale is set', fakeAsync(() => {
    createComponent();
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
    createComponent({
      isScaleSelectorDisabled: false,
    });
    const scaleSpy = spyOn(component.scaleSelector, 'open');
    component.openScaleSelector();
    fixture.detectChanges();

    expect(scaleSpy).toHaveBeenCalled();
  });

  it('should not call scaleSelector.open when openScaleSelector() is called if isScaleSelectorDisabled is true', () => {
    createComponent({
      isScaleSelectorDisabled: true,
    });
    spyOn(component.scaleSelector, 'open');

    component.openScaleSelector();

    expect(component.scaleSelector.open).not.toHaveBeenCalled();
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
        (toolsService.getDrawingTools as jasmine.Spy).and.returnValue([drawingCompareTool, otherTool]);

        createComponent();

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
      const legendTool = { command: COMMAND.toggleLegend, state: false } as CanvasCommand;
      const differentTool = { command: COMMAND.togglePointText, state: false } as CanvasCommand;
      (toolsService.getModeTools as jasmine.Spy).and.returnValue([legendTool, differentTool]);

      createComponent();

      (legendProcessor.isLegendActive as jasmine.Spy).and.returnValue(false);

      // initial value should not affect a different tool
      expect(differentTool.state).toBe(false);

      // a value should not affect a different tool
      fixture.componentRef.setInput('activeDrawing', { id: 'test-drawing-id0' } as Drawing);
      fixture.detectChanges();
      expect(legendProcessor.isLegendActive).toHaveBeenCalledWith({ id: 'test-drawing-id0' } as Drawing);
      expect(differentTool.state).toBe(false);

      component.modeTools.push(legendTool);
      fixture.componentRef.setInput('activeDrawing', { id: 'test-drawing-id1' } as Drawing);
      fixture.detectChanges();
      expect(legendProcessor.isLegendActive).toHaveBeenCalledWith({ id: 'test-drawing-id1' } as Drawing);
      expect(legendTool.state).toBe(false);
      expect(differentTool.state).toBe(false);

      (legendProcessor.isLegendActive as jasmine.Spy).and.returnValue(true);
      fixture.componentRef.setInput('activeDrawing', { id: 'test-drawing-id2' } as Drawing);
      fixture.detectChanges();
      expect(legendProcessor.isLegendActive).toHaveBeenCalledWith({ id: 'test-drawing-id2' } as Drawing);
      expect(legendTool.state).toBe(true);
      expect(differentTool.state).toBe(false);
    });

    describe('activeDrawingScaleId', () => {
      it('should set activeDrawingScaleId from input activeDrawing', () => {
        createComponent({
          activeDrawing: { scale: { id: 'test-scale' } } as Drawing,
        });
        expect(component.activeDrawingScaleId()).toEqual('test-scale');
      });

      it('should be undefined if activeDrawing input is not set', () => {
        createComponent();
        expect(component.activeDrawingScaleId()).toEqual(undefined);
      });
    });

    it('should disable dimension tool if drawing scale is isometric', () => {
      const dimensionTool: CanvasCommand = { tool: { name: AnnotationGroupType.dimension } } as CanvasCommand;
      (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([dimensionTool]);

      createComponent({
        activeDrawing: { scale: { scaleType: ScaleType.NoScale } } as Drawing,
      });

      expect(dimensionTool.enabled).toBeFalse();
    });

    it('should disable dimension tool if drawing scale is not set', () => {
      const dimensionTool: CanvasCommand = { tool: { name: AnnotationGroupType.dimension } } as CanvasCommand;
      (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([dimensionTool]);

      createComponent({
        activeDrawing: {} as Drawing,
      });

      expect(dimensionTool.enabled).toBeFalse();
    });

    it('should enable dimension tool if drawing scale is not isometric', () => {
      const dimensionTool: CanvasCommand = { tool: { name: AnnotationGroupType.dimension } } as CanvasCommand;
      (toolsService.getNonTakeoffTools as jasmine.Spy).and.returnValue([dimensionTool]);

      createComponent({
        activeDrawing: { scale: { scaleType: ScaleType.Imperial } } as Drawing,
      });

      expect(dimensionTool.enabled).toBeTrue();
    });
  });

  [true, false].forEach((testCase) => {
    it(`should change state = ${testCase} of toggleAutoCountResults tool when isAutoCountResultsEnabled = ${testCase}`, () => {
      const toggleAutoCountTool = { command: COMMAND.toggleAutoCountResults } as CanvasCommand;
      (toolsService.getTakeoffTools as jasmine.Spy).and.returnValue([toggleAutoCountTool]);

      createComponent();

      fixture.componentRef.setInput('isAutoCountResultsEnabled', testCase);
      fixture.detectChanges();

      expect(toggleAutoCountTool.state).toEqual(testCase);
    });
  });

  [true, false].forEach((testCase) => {
    it(`should change state = ${testCase} of debug tool when isDebugToolsEnabled = ${testCase}`, () => {
      const debugTool = { command: COMMAND.toggleDebugTools } as CanvasCommand;
      (toolsService.getDebugTools as jasmine.Spy).and.returnValue([debugTool]);

      createComponent();

      fixture.componentRef.setInput('isDebugToolsEnabled', testCase);
      fixture.detectChanges();

      expect(debugTool.state).toEqual(testCase);
    });
  });
});
