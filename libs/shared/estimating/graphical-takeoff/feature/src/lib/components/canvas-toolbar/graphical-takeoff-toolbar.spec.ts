import { CanvasCommand, COMMAND, TOOL_CATEGORY, TOOL_TYPE } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { ActiveCanvasService, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { StateService } from '@hcworkspace/shared/estimating/annotations/feature';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, of } from 'rxjs';
import { ToolsService } from '../../services/tools.service';
import { GraphicalTakeoffToolbar } from './graphical-takeoff-toolbar';

describe('GraphicalTakeoffToolbar', () => {
  let activeCanvasService: ActiveCanvasService;
  let graphicalTakeoffToolbar: GraphicalTakeoffToolbar;
  let toolsService: ToolsService;
  let stateService: StateService;
  let modeTools: CanvasCommand[];
  let takeoffTools: CanvasCommand[];
  let nonTakeoffTools: CanvasCommand[];
  let drawingTools: CanvasCommand[];

  beforeEach(() => {
    class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {}

    takeoffTools = [];

    nonTakeoffTools = [
      {
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        commandArgs: 'args',
        name: 'drawLine',
        tool: {
          name: 'drawLine',
        },
        cssIcon: 'far fa-meh',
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
      annotationMode: new BehaviorSubject(MODES.select),
      activeTool$: new BehaviorSubject(undefined),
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
      getShortcutTools: jasmine.createSpy('getShortcutTools').and.returnValue([]),
      getDrawingTools: jasmine.createSpy('getDrawingTools').and.returnValue(drawingTools),
    });

    stateService = MockService(StateService, {
      featureSaveOverlays$: EMPTY,
    });

    graphicalTakeoffToolbar = new TestGraphicalTakeoffToolbar(
      activeCanvasService,
      toolsService,
      false,
      stateService.featureSaveOverlays$
    );
  });

  it('should create an instance', () => {
    expect(graphicalTakeoffToolbar).toBeTruthy();
  });

  describe('active tool state', () => {
    it('should reset state when the tool is udefined', () => {
      const annotationTool = takeoffTools.concat(nonTakeoffTools).find((tool) => tool.command === COMMAND.drawAnnotation);
      annotationTool.state = true;

      activeCanvasService.activeTool$.next(undefined);

      expect(annotationTool.state).toBeFalse();
    });

    it('should set tool state value depending on active annotation tool (drawLine)', () => {
      const annotationTool = takeoffTools.concat(nonTakeoffTools).find((tool) => tool.command === COMMAND.drawAnnotation);
  
      expect(annotationTool.state).toBeFalsy();
  
      activeCanvasService.activeTool$.next({ name: 'drawLine'});
      expect(annotationTool.state).toBeTruthy();
  
      activeCanvasService.activeTool$.next({ name: 'otherTool' });
      expect(annotationTool.state).toBeFalsy();
    });
  
    it('should change the state for polarTool', () => {
      class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {}
      const polarTool = modeTools.find((tool) => tool.command === COMMAND.togglePolar);
  
      const polarSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.polarMode$ = polarSubject.asObservable();
  
      graphicalTakeoffToolbar = new TestGraphicalTakeoffToolbar(
        activeCanvasService,
        toolsService,
        false,
        stateService.featureSaveOverlays$
      );
      expect(polarTool.state).toEqual(false);
  
      polarSubject.next(true);
      expect(polarTool.state).toEqual(true);
    });

    it('should change the state for drawingCompare tool when the TruEst_LC_SaveOverlays FF is enabled', () => {
      stateService.featureSaveOverlays$ = of(true);
      class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {}
      const drawingCompareTool = drawingTools.find((tool) => tool.command === COMMAND.drawingCompare);
  
      const drawingCompareSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.drawingCompareMode$ = drawingCompareSubject.asObservable();
  
      graphicalTakeoffToolbar = new TestGraphicalTakeoffToolbar(
        activeCanvasService,
        toolsService,
        false,
        stateService.featureSaveOverlays$
      );
      expect(drawingCompareTool.state).toEqual(false);
  
      drawingCompareSubject.next(true);
      expect(drawingCompareTool.state).toEqual(true);
    });
  
    it('should NOT change the state for drawingCompare tool when the TruEst_LC_SaveOverlays FF is not enabled', () => {
      stateService.featureSaveOverlays$ = of(false);
      class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {}
      const drawingCompareTool = drawingTools.find((tool) => tool.command === COMMAND.drawingCompare);
  
      const drawingCompareSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.drawingCompareMode$ = drawingCompareSubject.asObservable();
  
      graphicalTakeoffToolbar = new TestGraphicalTakeoffToolbar(
        activeCanvasService,
        toolsService,
        false,
        stateService.featureSaveOverlays$
      );
      expect(drawingCompareTool.state).toEqual(false);
  
      drawingCompareSubject.next(true);
      expect(drawingCompareTool.state).toEqual(false);
    });
  
    it('should change the state for crosshairTool', () => {
      class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {}
      const crosshairTool = modeTools.find((tool) => tool.command === COMMAND.toggleCrosshair);
  
      const crosshairSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.isCrossHairEnabled$ = crosshairSubject.asObservable();
  
      graphicalTakeoffToolbar = new TestGraphicalTakeoffToolbar(
        activeCanvasService,
        toolsService,
        false,
        stateService.featureSaveOverlays$
      );
      expect(crosshairTool.state).toEqual(false);
  
      crosshairSubject.next(true);
      expect(crosshairTool.state).toEqual(true);
    });
  
    it('should change the state for toggleAnnotationsTool', () => {
      class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {}
      const toggleAnnotationsTool = modeTools.find((tool) => tool.command === COMMAND.toggleAnnotations);
  
      const toggleAnnotationsSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.toggleAnnotations$ = toggleAnnotationsSubject.asObservable();
  
      graphicalTakeoffToolbar = new TestGraphicalTakeoffToolbar(
        activeCanvasService,
        toolsService,
        false,
        stateService.featureSaveOverlays$
      );
      expect(toggleAnnotationsTool.state).toEqual(false);
  
      toggleAnnotationsSubject.next(true);
      expect(toggleAnnotationsTool.state).toEqual(true);
    });
  
    it('should change the state for pointTextTool', () => {
      class TestGraphicalTakeoffToolbar extends GraphicalTakeoffToolbar {}
      const pointTextTool = modeTools.find((tool) => tool.command === COMMAND.togglePointText);
  
      const pointTextSubject = new BehaviorSubject<boolean>(false);
      activeCanvasService.pointText$ = pointTextSubject.asObservable();
  
      graphicalTakeoffToolbar = new TestGraphicalTakeoffToolbar(
        activeCanvasService,
        toolsService,
        false,
        stateService.featureSaveOverlays$
      );
      expect(pointTextTool.state).toEqual(false);
  
      pointTextSubject.next(true);
      expect(pointTextTool.state).toEqual(true);
    });

  });
});
