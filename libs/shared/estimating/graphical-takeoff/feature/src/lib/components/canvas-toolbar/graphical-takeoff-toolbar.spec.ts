import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  COMMAND,
  CanvasCommand,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { MockService } from 'ng-mocks';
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
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    toolsService = MockService(ToolsService, {
      getTakeoffTools: jest.fn(() => takeoffTools),
      getNonTakeoffTools: jest.fn(() => nonTakeoffTools),
      getModeTools: jest.fn(() => modeTools),
      getDrawingTools: jest.fn(() => drawingTools),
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

      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(signal(undefined));

      createComponent();

      expect(annotationTool.state).toBeFalse();
    });

    it('should set tool state value depending on active annotation tool (drawLine)', () => {
      const annotationTool = takeoffTools
        .concat(nonTakeoffTools)
        .find((tool) => tool.command === COMMAND.drawAnnotation);

      const canvasTool = signal(undefined);
      jest.spyOn(sharedGraphicalTakeoffFacade, 'canvasTool').mockImplementation(canvasTool);

      createComponent();
      expect(annotationTool.state).toBeFalsy();

      canvasTool.set({ name: AnnotationGroupType.lineHighlighter });
      fixture.detectChanges();
      expect(annotationTool.state).toBeTruthy();

      canvasTool.set({ name: AnnotationGroupType.arrow });
      fixture.detectChanges();
      expect(annotationTool.state).toBeFalsy();
    });

    it('should change the state for drawingCompare tool', () => {
      const drawingCompareTool = drawingTools.find((tool) => tool.command === COMMAND.drawingCompare);

      const isDrawingCompareModeActive = signal(false);
      jest.spyOn(drawingCompareApi, 'drawingCompareMode').mockImplementation(isDrawingCompareModeActive);

      createComponent();
      expect(drawingCompareTool.state).toEqual(false);

      isDrawingCompareModeActive.set(true);
      fixture.detectChanges();

      expect(drawingCompareTool.state).toEqual(true);
    });
  });
});
