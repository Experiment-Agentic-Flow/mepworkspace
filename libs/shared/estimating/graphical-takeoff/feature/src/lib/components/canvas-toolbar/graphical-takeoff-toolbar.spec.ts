import {
  ActiveCanvasService,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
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
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';

describe('GraphicalTakeoffToolbar', () => {
  class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {}

  let activeCanvasService: ActiveCanvasService;
  let graphicalTakeoffToolbar: GraphicalTakeoffToolbar;
  let toolsService: ToolsService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let modeTools: CanvasCommand[];
  let takeoffTools: CanvasCommand[];
  let nonTakeoffTools: CanvasCommand[];
  let drawingTools: CanvasCommand[];

  beforeEach(() => {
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

    activeCanvasService = MockService(ActiveCanvasService, {
      polarMode$: EMPTY,
      isCrossHairEnabled$: EMPTY,
      toggleAnnotations$: EMPTY,
      pointText$: EMPTY,
      drawingCompareMode$: EMPTY,
    });

    toolsService = MockService(ToolsService, {
      getTakeoffTools: jasmine.createSpy('getTakeoffTools').and.returnValue(takeoffTools),
      getNonTakeoffTools: jasmine.createSpy('getNonTakeoffTools').and.returnValue(nonTakeoffTools),
      getModeTools: jasmine.createSpy('getModeTools').and.returnValue(modeTools),
      getDrawingTools: jasmine.createSpy('getDrawingTools').and.returnValue(drawingTools),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      get canvasTool$() {
        return EMPTY;
      },
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    graphicalTakeoffToolbar = undefined;
  });

  function createComponent() {
    graphicalTakeoffToolbar = new TestGraphicalTakeoffToolbar(
      activeCanvasService,
      sharedGraphicalTakeoffFacade,
      false,
      toolsService
    );
    return graphicalTakeoffToolbar;
  }

  it('should create an instance', () => {
    createComponent();
    expect(graphicalTakeoffToolbar).toBeTruthy();
  });

  describe('active tool state', () => {
    it('should reset state when the tool is undefined', () => {
      const annotationTool = takeoffTools
        .concat(nonTakeoffTools)
        .find((tool) => tool.command === COMMAND.drawAnnotation);
      annotationTool.state = true;

      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool$').and.returnValue(of(undefined));

      createComponent();

      expect(annotationTool.state).toBeFalse();
    });

    it('should set tool state value depending on active annotation tool (drawLine)', () => {
      const annotationTool = takeoffTools
        .concat(nonTakeoffTools)
        .find((tool) => tool.command === COMMAND.drawAnnotation);

      const canvasTool$ = new BehaviorSubject<CanvasTool>(undefined);
      spyOnProperty(sharedGraphicalTakeoffFacade, 'canvasTool$').and.returnValue(canvasTool$);

      createComponent();
      expect(annotationTool.state).toBeFalsy();

      canvasTool$.next({ name: AnnotationGroupType.lineHighlighter });
      expect(annotationTool.state).toBeTruthy();

      canvasTool$.next({ name: AnnotationGroupType.arrow });
      expect(annotationTool.state).toBeFalsy();
    });

    it('should change the state for polarTool', () => {
      const polarTool = modeTools.find((tool) => tool.command === COMMAND.togglePolar);

      const polarSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.polarMode$ = polarSubject.asObservable();

      createComponent();
      expect(polarTool.state).toEqual(false);

      polarSubject.next(true);
      expect(polarTool.state).toEqual(true);
    });

    it('should change the state for drawingCompare tool', () => {
      const drawingCompareTool = drawingTools.find((tool) => tool.command === COMMAND.drawingCompare);

      const drawingCompareSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.drawingCompareMode$ = drawingCompareSubject.asObservable();

      createComponent();
      expect(drawingCompareTool.state).toEqual(false);

      drawingCompareSubject.next(true);
      expect(drawingCompareTool.state).toEqual(true);
    });

    it('should change the state for crosshairTool', () => {
      const crosshairTool = modeTools.find((tool) => tool.command === COMMAND.toggleCrosshair);

      const crosshairSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.isCrossHairEnabled$ = crosshairSubject.asObservable();

      createComponent();
      expect(crosshairTool.state).toEqual(false);

      crosshairSubject.next(true);
      expect(crosshairTool.state).toEqual(true);
    });

    it('should change the state for toggleAnnotationsTool', () => {
      const toggleAnnotationsTool = modeTools.find((tool) => tool.command === COMMAND.toggleAnnotations);

      const toggleAnnotationsSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.toggleAnnotations$ = toggleAnnotationsSubject.asObservable();

      createComponent();
      expect(toggleAnnotationsTool.state).toEqual(false);

      toggleAnnotationsSubject.next(true);
      expect(toggleAnnotationsTool.state).toEqual(true);
    });

    it('should change the state for pointTextTool', () => {
      const pointTextTool = modeTools.find((tool) => tool.command === COMMAND.togglePointText);

      const pointTextSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.pointText$ = pointTextSubject.asObservable();

      createComponent();
      expect(pointTextTool.state).toEqual(false);

      pointTextSubject.next(true);
      expect(pointTextTool.state).toEqual(true);
    });
  });
});
