import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  COMMAND,
  CanvasCommand,
  CanvasTool,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ToolsService } from '../../services/tools.service';
import { GraphicalTakeoffToolbar } from './graphical-takeoff-toolbar';

describe('GraphicalTakeoffToolbar', () => {
  let drawingCompareApi: DrawingCompareApi;
  let toolsService: ToolsService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let modeTools: CanvasCommand[];
  let takeoffTools: CanvasCommand[];
  let nonTakeoffTools: CanvasCommand[];
  let drawingTools: CanvasCommand[];

  @Component({})
  class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {
    constructor(
      _drawingCompareApi: DrawingCompareApi,
      _sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
      _toolsService: ToolsService
    ) {
      super(_drawingCompareApi, true, _sharedGraphicalTakeoffFacade, _toolsService);
    }
  }
  let fixture: ComponentFixture<TestGraphicalTakeoffToolbar>;

  beforeEach(async () => {
    takeoffTools = [];

    nonTakeoffTools = [
      {
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        commandArgs: 'args',
        name: 'drawLine',
        tool: {
          name: AnnotationGroupType.lineHighlighter,
        },
        state: false,
        enabled: true,
        active: false,
      },
    ];

    modeTools = [
      {
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePolar,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'polarMode',
        state: false,
        enabled: true,
        active: false,
      },
      {
        type: TOOL_TYPE.toggle,
        command: COMMAND.togglePointText,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'pointText',
        state: false,
        enabled: true,
        active: false,
      },
      {
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleCrosshair,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'Crosshair Tools',
        state: false,
        enabled: true,
        active: false,
      },
      {
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleAnnotations,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        name: 'toggle annotations',
        state: false,
        enabled: true,
        active: false,
      },
    ];

    drawingTools = [
      {
        type: TOOL_TYPE.custom,
        command: COMMAND.drawingCompare,
        category: TOOL_CATEGORY.drawing,
        executeImmediately: true,
        name: 'drawingCompare',
        enabled: true,
        state: false,
      },
    ];

    drawingCompareApi = MockService(DrawingCompareApi, {
      get drawingCompareMode() {
        return signal(false);
      },
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool() {
        return signal(undefined);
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
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    toolsService = MockService(ToolsService, {
      getTakeoffTools: jasmine.createSpy('getTakeoffTools').and.returnValue(takeoffTools),
      getNonTakeoffTools: jasmine.createSpy('getNonTakeoffTools').and.returnValue(nonTakeoffTools),
      getModeTools: jasmine.createSpy('getModeTools').and.returnValue(modeTools),
      getDrawingTools: jasmine.createSpy('getDrawingTools').and.returnValue(drawingTools),
    });

    await TestBed.configureTestingModule({
      declarations: [TestGraphicalTakeoffToolbar],
      providers: [
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: 'isDetached', useValue: false },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: ToolsService, useValue: toolsService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(TestGraphicalTakeoffToolbar);
    fixture.detectChanges();
  }

  describe('active tool state', () => {
    it('should reset state when the tool is undefined', () => {
      const annotationTool = takeoffTools
        .concat(nonTakeoffTools)
        .find((tool) => tool.command === COMMAND.drawAnnotation);
      annotationTool.state = true;

      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool').and.returnValue(signal(undefined));

      createComponent();

      expect(annotationTool.state).toBeFalse();
    });

    it('should set tool state value depending on active annotation tool (drawLine)', () => {
      const annotationTool = takeoffTools
        .concat(nonTakeoffTools)
        .find((tool) => tool.command === COMMAND.drawAnnotation);

      const canvasTool = signal(undefined);
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool').and.returnValue(canvasTool);

      createComponent();
      expect(annotationTool.state).toBeFalsy();

      canvasTool.set({ name: AnnotationGroupType.lineHighlighter });
      fixture.detectChanges();
      expect(annotationTool.state).toBeTruthy();

      canvasTool.set({ name: AnnotationGroupType.arrow });
      fixture.detectChanges();
      expect(annotationTool.state).toBeFalsy();
    });

    it('should change the state for polarTool', () => {
      const polarTool = modeTools.find((tool) => tool.command === COMMAND.togglePolar);

      const polarMode = signal(false);
      spyOnProperty(sharedGraphicalTakeoffFacade, 'polarMode', 'get').and.returnValue(polarMode);

      createComponent();

      expect(polarTool.state).toEqual(false);

      polarMode.set(true);
      fixture.detectChanges();

      expect(polarTool.state).toEqual(true);
    });

    it('should change the state for isCrossHairEnabled', () => {
      const crosshairTool = modeTools.find((tool) => tool.command === COMMAND.toggleCrosshair);

      const isCrossHairEnabled = signal(false);
      spyOnProperty(sharedGraphicalTakeoffFacade, 'isCrossHairEnabled', 'get').and.returnValue(isCrossHairEnabled);

      createComponent();

      expect(crosshairTool.state).toEqual(false);

      isCrossHairEnabled.set(true);
      fixture.detectChanges();

      expect(crosshairTool.state).toEqual(true);
    });

    it('should change the state for pointTextTool', () => {
      const pointTextTool = modeTools.find((tool) => tool.command === COMMAND.togglePointText);

      const isPointTextActive = signal(false);
      spyOnProperty(sharedGraphicalTakeoffFacade, 'pointText', 'get').and.returnValue(isPointTextActive);

      createComponent();

      expect(pointTextTool.state).toEqual(false);

      isPointTextActive.set(true);
      fixture.detectChanges();

      expect(pointTextTool.state).toEqual(true);
    });

    it('should change the state for toggleAnnotationsTool', () => {
      const toggleAnnotationsTool = modeTools.find((tool) => tool.command === COMMAND.toggleAnnotations);

      const areAnnotationsHidden = signal(false);
      spyOnProperty(sharedGraphicalTakeoffFacade, 'areAnnotationsHidden', 'get').and.returnValue(areAnnotationsHidden);

      createComponent();

      expect(toggleAnnotationsTool.state).toEqual(false);

      areAnnotationsHidden.set(true);
      fixture.detectChanges();

      expect(toggleAnnotationsTool.state).toEqual(true);
    });

    it('should change the state for drawingCompare tool', () => {
      const drawingCompareTool = drawingTools.find((tool) => tool.command === COMMAND.drawingCompare);

      const isDrawingCompareModeActive = signal(false);
      spyOnProperty(drawingCompareApi, 'drawingCompareMode', 'get').and.returnValue(isDrawingCompareModeActive);

      createComponent();
      expect(drawingCompareTool.state).toEqual(false);

      isDrawingCompareModeActive.set(true);
      fixture.detectChanges();

      expect(drawingCompareTool.state).toEqual(true);
    });
  });
});
