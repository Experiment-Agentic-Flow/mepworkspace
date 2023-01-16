import { inject, TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { ToolsService } from './tools.service';

import {
  CanvasCommand,
  CANVAS_OBJECT_GROUP_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/canvas-framework/model';
import { AnnotationsConstants } from '@hcworkspace/shared/estimating/annotations/util';
import { ToolsProvider } from './tools.provider';

describe('ToolsService', () => {
  let stateService: StateService;
  let toolsProvider: ToolsProvider;
  let translocoService: TranslocoService;

  beforeEach(() => {
    stateService = {
      enableCopyPasteAnnotations$: of(true),
      enableMergeSplitAnnotations$: of(true),
      enableDimensionTool$: of(true),
      enableArrowTool$: of(true),
      enableAreaTool$: of(true),
      enableDrawingCompare$: of(true),
      enableHighlighterTool$: of(true),
      enableRectangularWorkspaceTool$: of(true),
      enablePolygonWorkspaceTool$: of(true),
      enableManualCountTool$: of(true),
      enableLengthTool$: of(true),
      enableAutoCountTool$: of(true),
      enableAddersElevation$: of(true),
      enableMultiPageRuns$: of(true),
      enableManualLinkedCountTool$: of(true),
      enableManualLinkedLengthTool$: of(true),
      canvasSettings$: of(),
      polarSettings$: of(),
      enableLegend$: of(false),
      enablePolarModeTool$: of(true),
      enableStyles$: of(),
      enableLayers$: of(),
      selectedOrDefaultStyle$: of(),
      showSegmentLength$: of(),
      showVerticalLength$: of(),
      showPointText$: of(),
      enableDebugTool$: of(),
      selectedDrawing$: of(),
      keyboardShortcuts$: of(),
      enableLinkedViewTool$: of(),
      featureMeasurementSummary$: of(),
      enableRenderPDFOnCanvas$: of(),
    } as StateService;

    translocoService = {
      translate: (key) => `[${key}]`,
    } as TranslocoService;

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ToolsService,
        { provide: TranslocoService, useFactory: () => translocoService },
        { provide: StateService, useValue: stateService },
      ],
    });

    toolsProvider = TestBed.inject(ToolsProvider);
  });

  it('should be created', inject([ToolsService], (service: ToolsService) => {
    expect(service).toBeTruthy();
  }));

  it('ngOnDestroy() should set alive to false', () => {
    const subject = TestBed.inject(ToolsService);
    expect(subject.alive).toBe(true);

    subject.ngOnDestroy();
    expect(subject.alive).toBe(false);
  });

  describe('buildCommand', () => {
    it('should build a start takeoff command', inject([ToolsService], (service: ToolsService) => {
      const commandRequest = {
        command: COMMAND.startRun,
        commandArgs: { systemColor: 'color1', type: 'count', materialJointId: 'materialJointId', systemId: 'systemId' },
        message: 'add takeoff',
      };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('command: add takeoff');
      });
    }));

    it('should build an end takeoff command', inject([ToolsService], (service: ToolsService) => {
      const commandRequest = { command: COMMAND.endRun, commandArgs: null, message: 'end takeoff' };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('endRun');
      });
    }));

    it('should build a cancel takeoff command', inject([ToolsService], (service: ToolsService) => {
      const commandRequest = { command: COMMAND.cancelRun, commandArgs: null, message: 'cancel takeoff' };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('Cancel Run');
      });
    }));

    it('should build a delete takeoff command', inject([ToolsService], (service: ToolsService) => {
      const commandRequest = { command: COMMAND.hideAnnotationsByTakeoffIdsOnCanvas, commandArgs: null, message: null };
      let result$ = service.buildCommand(commandRequest);
      result$.subscribe((command: CanvasCommand) => {
        expect(command).toBeTruthy();
        expect(command.name).toBe('command: hideAnnotationsByTakeoffIdsOnCanvas');
      });
    }));

    it('should console.log as a default', inject([ToolsService], (service: ToolsService) => {
      const consoleSpy = spyOn(window.console, 'log');
      const commandRequest = { command: null, commandArgs: null, message: '' };

      service.buildCommand(commandRequest);

      expect(consoleSpy).toHaveBeenCalled();
    }));
  });

  it('should validate takeoff args', () => {
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const goodArgs = {
      id: 'myid',
      takeoffId: 'mytakeoffId',
      systemId: 'mySystemId',
      sizeId: 'mySizeId',
      type: 'type',
      systemColor: 'systemColor',
    };

    const badArgs = {
      id: '',
      takeoffId: '',
      systemId: '',
      sizeId: '',
      type: '',
      systemColor: '',
    };

    const goodResult = toolsService.validateTakeoffArgs(goodArgs);
    const badResult = toolsService.validateTakeoffArgs(badArgs);

    expect(goodResult).toBeTruthy();
    expect(badResult).toBeFalsy();
  });

  it('should translate takeoff command', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const toolsService: ToolsService = TestBed.inject(ToolsService);
    toolsService.buildAddTakeoffCommand(<any>{});

    expect(translationSpy).toHaveBeenCalledTimes(1);
  });

  it('should translate tools name', () => {
    const translocoService: TranslocoService = TestBed.inject(TranslocoService);
    const translationSpy = spyOn(translocoService, 'translate');

    const toolsService: ToolsService = TestBed.inject(ToolsService);
    toolsService.getTools(<any>{}, <any>{});

    expect(translationSpy).toHaveBeenCalledTimes(10);
  });

  it('createTakeoffArgs() should use attributes on data if present', () => {
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const fakeData = {
      id: 'aaa',
      takeoffId: 'bbb',
      type: 'ccc',
      materialJointId: 'ddd',
      systemId: 'eee',
      isAddition: true,
      style: {},
    };

    const expected = {
      takeoffId: 'bbb',
      groupId: 'aaa',
      name: CANVAS_OBJECT_GROUP_TYPE.connectedLine,
      isAddition: true,
      takeoffItem: { materialJointId: 'ddd', configuredSystemId: 'eee' },
      style: {},
    };

    const result = toolsService.createTakeoffArgs(fakeData);

    expect(result).toEqual({ ...expected });
  });

  it('buildSingleUseCommand() should build and return a command using default options', () => {
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const commandName: COMMAND = COMMAND.startRun;
    const commandArgs = {
      systemColor: 'color1',
      type: 'count',
      materialJointId: 'materialJointId',
      systemId: 'systemId',
    };

    const result = toolsService.buildSingleUseCommand(commandName, commandArgs);

    expect(result.type).toEqual(TOOL_TYPE.simple);
    expect(result.command).toEqual(commandName);
    expect(result.commandArgs).toEqual({ ...commandArgs });
    expect(result.category).toEqual(TOOL_CATEGORY.singleUseCommand);
    expect(result.name).toEqual(COMMAND.startRun);
    expect(result.cssIcon).toEqual('far fa-meh');
    expect(result.enabled).toEqual(true);
  });

  it('getVertexEditableObjectTypes() should return CANVAS_OBJECT_GROUP_TYPE[]', () => {
    const toolsService: ToolsService = TestBed.inject(ToolsService);
    const expected = [CANVAS_OBJECT_GROUP_TYPE.pointGroup, CANVAS_OBJECT_GROUP_TYPE.dimensionLine];

    const result = toolsService.getVertexEditableObjectTypes();

    expect(result).toEqual(expected);
  });

  describe('getNavigationTools()', () => {
    it('should return all navigation tools', () => {
      const tools = TestBed.inject(ToolsService).getNavigationTools();

      expect(tools).toEqual([
        toolsProvider.select,
        toolsProvider.pan,
        toolsProvider.zoomIn,
        toolsProvider.zoomOut,
        toolsProvider.actualSize,
        toolsProvider.fitToWindow,
      ]);
    });
  });

  describe('getNonTakeoffTools()', () => {
    it('should return all non takeoff tools if all features are enabled', () => {
      stateService.enableDimensionTool$ = of(true);
      stateService.enableHighlighterTool$ = of(true);
      stateService.enableArrowTool$ = of(true);
      stateService.enableLinkedViewTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();

      expect(tools).toEqual([
        toolsProvider.polygon,
        toolsProvider.rectangle,
        toolsProvider.circle,
        toolsProvider.stickyNote,
        toolsProvider.arrow,
        toolsProvider.highlighterLine,
        toolsProvider.highlighter,
        toolsProvider.dimensionLine,
        toolsProvider.linkedView,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      stateService.enableDimensionTool$ = of(true);
      stateService.enableHighlighterTool$ = of(true);
      stateService.enableArrowTool$ = of(true);
      stateService.enableLinkedViewTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getNonTakeoffTools(true);

      expect(tools).toEqual([
        toolsProvider.polygon,
        toolsProvider.rectangle,
        toolsProvider.circle,
        toolsProvider.stickyNote,
        toolsProvider.arrow,
        toolsProvider.highlighterLine,
        toolsProvider.highlighter,
      ]);
    });

    it('should not include dimension if not enabled', () => {
      stateService.enableDimensionTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();
      expect(tools).not.toContain(toolsProvider.dimensionLine);
    });

    it('should not include arrow if not enabled', () => {
      stateService.enableArrowTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();
      expect(tools).not.toContain(toolsProvider.arrow);
    });

    it('should not include highlighter if not enabled', () => {
      stateService.enableHighlighterTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();
      expect(tools).not.toContain(toolsProvider.highlighter);
    });

    it('should not include highlighter line if not enabled', () => {
      stateService.enableHighlighterTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();
      expect(tools).not.toContain(toolsProvider.highlighterLine);
    });

    it('should not include linkedView if not enabled', () => {
      stateService.enableLinkedViewTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools();
      expect(tools).not.toContain(toolsProvider.linkedView);
    });

    it('should not include dimension and linkedView tools for detached window', () => {
      stateService.enableDimensionTool$ = of(true);
      stateService.enableLinkedViewTool$ = of(true);
      const tools = TestBed.inject(ToolsService).getNonTakeoffTools(true);
      expect(tools).not.toContain(toolsProvider.dimensionLine);
      expect(tools).not.toContain(toolsProvider.linkedView);
    });
  });

  describe('getWorkspaceTools()', () => {
    it('should return all workspace tools if all features are enabled', () => {
      stateService.enableRectangularWorkspaceTool$ = of(true);
      stateService.enablePolygonWorkspaceTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getWorkspaceTools();

      expect(tools).toEqual([toolsProvider.rectangleWorkspace, toolsProvider.polygonWorkspace]);
    });

    it('should not include rectangle workspace if not enabled', () => {
      stateService.enableRectangularWorkspaceTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getWorkspaceTools();
      expect(tools).not.toContain(toolsProvider.rectangleWorkspace);
    });

    it('should not include polygon workspace if not enabled', () => {
      stateService.enablePolygonWorkspaceTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getWorkspaceTools();
      expect(tools).not.toContain(toolsProvider.polygonWorkspace);
    });
  });

  describe('getTakeoffTools()', () => {
    it('should return all takeoff tools if all features are enabled', () => {
      stateService.enableManualCountTool$ = of(true);
      stateService.enableLengthTool$ = of(true);
      stateService.enableAutoCountTool$ = of(true);
      stateService.enableAreaTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getTakeoffTools();

      expect(tools).toEqual([
        toolsProvider.area,
        toolsProvider.pointGroup,
        toolsProvider.connectedLine,
        toolsProvider.autoCount,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      stateService.enableManualCountTool$ = of(true);
      stateService.enableLengthTool$ = of(true);
      stateService.enableAutoCountTool$ = of(true);
      stateService.enableAreaTool$ = of(true);

      const tools = TestBed.inject(ToolsService).getTakeoffTools(true);

      expect(tools).toEqual([
        toolsProvider.area,
        toolsProvider.pointGroup,
        toolsProvider.connectedLine,
      ]);
    });

    it('should not include manual count if not enabled', () => {
      stateService.enableManualCountTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.pointGroup);
    });

    it('should not include length if not enabled', () => {
      stateService.enableLengthTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.connectedLine);
    });

    it('should not include auto count if not enabled', () => {
      stateService.enableAutoCountTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.autoCount);
    });

    it('should not include area if not enabled', () => {
      stateService.enableAreaTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getTakeoffTools();
      expect(tools).not.toContain(toolsProvider.area);
    });
  });

  describe('getAdditionTool()', () => {
    it('should return connectedLine tool if enabled', () => {
      stateService.enableLengthTool$ = of(true);

      const tool = TestBed.inject(ToolsService).getAdditionTool({
        groupType: CANVAS_OBJECT_GROUP_TYPE.connectedLine,
        groupId: 'gid',
        fill: 'fill',
        baseFill: 'base-fill',
        stroke: 'stroke',
        baseStroke: 'base-stroke',
        strokeWidth: 2,
        linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
        circleStyle: 'circle',
        radius: 2,
        pointText: 'point-text',
        layerId: 'default',
        styleId: 'default',
        opacity: 0,
      });

      expect(tool).toEqual({
        ...toolsProvider.connectedLine,
        tool: {
          ...toolsProvider.connectedLine.tool,
          isAddition: true,
          groupId: 'gid',
          style: {
            baseFill: 'base-fill',
            baseStroke: 'base-stroke',
            strokeWidth: 2,
            linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
            circleStyle: 'circle',
            radius: 2,
            layerId: 'default',
            styleId: 'default',
            pointText: 'point-text',
            opacity: 0,
          },
        },
      });
    });

    it('should return pointGroup tool if enabled', () => {
      stateService.enableManualCountTool$ = of(true);

      const tool = TestBed.inject(ToolsService).getAdditionTool({
        groupType: CANVAS_OBJECT_GROUP_TYPE.pointGroup,
        groupId: 'gid',
        fill: 'fill',
        baseFill: 'base-fill',
        stroke: 'stroke',
        baseStroke: 'base-stroke',
        strokeWidth: 2,
        linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
        circleStyle: 'circle',
        radius: 2,
        pointText: 'point-text',
        layerId: 'default',
        styleId: 'default',
        opacity: 0,
      });

      expect(tool).toEqual({
        ...toolsProvider.pointGroup,
        tool: {
          ...toolsProvider.pointGroup.tool,
          isAddition: true,
          groupId: 'gid',
          style: {
            baseFill: 'base-fill',
            baseStroke: 'base-stroke',
            strokeWidth: 2,
            linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
            circleStyle: 'circle',
            radius: 2,
            layerId: 'default',
            styleId: 'default',
            pointText: 'point-text',
            opacity: 0,
          },
        },
      });
    });

    it(
      'should return searchResults tool if the object has the groupType ="' +
        AnnotationsConstants.GROUP_TYPE.searchResults +
        '"',
      () => {
        const tool = TestBed.inject(ToolsService).getAdditionTool({
          groupType: CANVAS_OBJECT_GROUP_TYPE.searchResults,
          groupId: 'gid',
          fill: 'fill',
          baseFill: 'base-fill',
          stroke: 'stroke',
          baseStroke: 'base-stroke',
          strokeWidth: 2,
          linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
          circleStyle: 'circle',
          radius: 2,
          pointText: 'point-text',
          layerId: 'default',
          styleId: 'default',
          opacity: 0,
        });

        expect(tool).toEqual({
          ...toolsProvider.searchResults,
          tool: {
            ...toolsProvider.searchResults.tool,
            isAddition: true,
            groupId: 'gid',
            style: {
              baseFill: 'base-fill',
              baseStroke: 'base-stroke',
              strokeWidth: 2,
              linePattern: { name: 'linePattern', strokeDashArray: [1, 2] },
              circleStyle: 'circle',
              radius: 2,
              layerId: 'default',
              styleId: 'default',
              pointText: 'point-text',
              opacity: 0,
            },
          },
        });
      }
    );
  });

  describe('getModeTools()', () => {
    it('should return all mode tools if all features are enabled', () => {
      stateService.enableLegend$ = of(true);
      stateService.enablePolarModeTool$ = of(true);
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getModeTools();

      expect(tools).toEqual([
        toolsProvider.legend,
        toolsProvider.toggleAnnotations,
        toolsProvider.pointText,
        toolsProvider.crosshair,
        toolsProvider.polar,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      stateService.enableLegend$ = of(true);
      stateService.enablePolarModeTool$ = of(true);
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getModeTools(true);

      expect(tools).toEqual([
        toolsProvider.toggleAnnotations,
        toolsProvider.pointText,
        toolsProvider.crosshair,
        toolsProvider.polar,
      ]);
    });

    it('should not include legend if not enabled', () => {
      stateService.enableLegend$ = of(false);

      const tools = TestBed.inject(ToolsService).getModeTools();

      expect(tools).not.toContain(toolsProvider.legend);
    });

    it('should not include polar tool if not enabled', () => {
      stateService.enablePolarModeTool$ = of(false);

      const tools = TestBed.inject(ToolsService).getModeTools();

      expect(tools).not.toContain(toolsProvider.polar);
      expect(tools).not.toContain(toolsProvider.togglePolarOverride);
    });

    it('should not include toggle Adders/Elevations if not enabled', () => {
      stateService.enableAddersElevation$ = of(false);

      const tools = TestBed.inject(ToolsService).getModeTools();

      expect(tools).not.toContain(toolsProvider.toggleAddersAndElevations);
    });
  });

  describe('getShortcutTools()', () => {
    it('should return all mode tools if all features are enabled', () => {
      stateService.enableLegend$ = of(true);
      stateService.enablePolarModeTool$ = of(true);
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getShortcutTools();

      expect(tools).toEqual([
        toolsProvider.cancelRun,
        toolsProvider.copy,
        toolsProvider.paste,
        toolsProvider.undo,
        toolsProvider.disconnect,
        toolsProvider.uncount,
        toolsProvider.combineTools([toolsProvider.uncount, toolsProvider.disconnect]),
        toolsProvider.togglePolarOverride,
        toolsProvider.combineTools([toolsProvider.togglePolarOverride, toolsProvider.uncount]),
        toolsProvider.autoCountSearchTool,
        toolsProvider.addToRun,
        toolsProvider.nextDrawing,
        toolsProvider.previousDrawing,
        toolsProvider.previouslySelectedDrawing,
        toolsProvider.nextSelectedDrawing,
        toolsProvider.openLayerSelector,
        toolsProvider.openStyleSelector,
        toolsProvider.toggleAddersAndElevations,
      ]);
    });

    it('should only include tools that work on detached if requested', () => {
      stateService.enableLegend$ = of(true);
      stateService.enablePolarModeTool$ = of(true);
      stateService.enableAddersElevation$ = of(true);

      const tools = TestBed.inject(ToolsService).getShortcutTools(true);

      expect(tools).toEqual([
        toolsProvider.cancelRun,
        toolsProvider.copy,
        toolsProvider.paste,
        toolsProvider.undo,
        toolsProvider.disconnect,
        toolsProvider.uncount,
        toolsProvider.combineTools([toolsProvider.uncount, toolsProvider.disconnect]),
        toolsProvider.togglePolarOverride,
        toolsProvider.combineTools([toolsProvider.togglePolarOverride, toolsProvider.uncount]),
        toolsProvider.addToRun,
      ]);
    });

    it('should not include legend if not enabled', () => {
      stateService.enableLegend$ = of(false);

      const tools = TestBed.inject(ToolsService).getShortcutTools();

      expect(tools).not.toContain(toolsProvider.legend);
    });

    it('should not include polar tool if not enabled', () => {
      stateService.enablePolarModeTool$ = of(false);

      const tools = TestBed.inject(ToolsService).getShortcutTools();

      expect(tools).not.toContain(toolsProvider.polar);
      expect(tools).not.toContain(toolsProvider.togglePolarOverride);
    });

    it('should not include toggle Adders/Elevations if not enabled', () => {
      stateService.enableAddersElevation$ = of(false);

      const tools = TestBed.inject(ToolsService).getShortcutTools();

      expect(tools).not.toContain(toolsProvider.toggleAddersAndElevations);
    });
  });

  describe('getDrawingTools()', () => {
    it('should include drawing compare tool', () => {
      stateService.enableDrawingCompare$ = of(true);
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.drawingCompare);
    });

    it('should not include drawing compare tool', () => {
      stateService.enableDrawingCompare$ = of(false);
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).not.toContain(toolsProvider.drawingCompare);
    });

    it('should include rename drawing tool', () => {
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.renameCurrentDrawing);
    });

    it('should include measurement summary tool if featureMeasurementSummary is true', () => {
      stateService.featureMeasurementSummary$ = of(true);
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.measurementSummary);
    });

    it('should not include measurement summary tool if featureMeasurementSummary is false', () => {
      stateService.featureMeasurementSummary$ = of(false);
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).not.toContain(toolsProvider.measurementSummary);
    });

    it('should include drawing compare tool', () => {
      const tools = TestBed.inject(ToolsService).getDrawingTools();
      expect(tools).toContain(toolsProvider.downloadActiveDrawing);
    });
  });

  describe('getTextEditableObjectTypes()', () => {
    it('should return text-related editable object types', () => {
      const subject = TestBed.inject(ToolsService);
      const expected = [CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace, CANVAS_OBJECT_GROUP_TYPE.stickyNote];

      const result = subject.getTextEditableObjectTypes();

      expect(result).toEqual(expected);
    });
  });

  describe('getStyleEditableObjectTypes()', () => {
    it('should return style-related editable object types', () => {
      const subject = TestBed.inject(ToolsService);
      const expected = [
        CANVAS_OBJECT_GROUP_TYPE.arrowLine,
        CANVAS_OBJECT_GROUP_TYPE.circle,
        CANVAS_OBJECT_GROUP_TYPE.connectedLine,
        CANVAS_OBJECT_GROUP_TYPE.connectedPolygon,
        CANVAS_OBJECT_GROUP_TYPE.dimensionLine,
        CANVAS_OBJECT_GROUP_TYPE.highlighterLine,
        CANVAS_OBJECT_GROUP_TYPE.pointGroup,
        CANVAS_OBJECT_GROUP_TYPE.polygon,
        CANVAS_OBJECT_GROUP_TYPE.rectangle,
        CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace,
        CANVAS_OBJECT_GROUP_TYPE.stickyNote,
      ];

      const result = subject.getStyleEditableObjectTypes();

      expect(result).toEqual(expected);
    });
  });

  describe('getDebugTools()', () => {
    it('should include debug tool', () => {
      stateService.enableDebugTool$ = of(true);
      const tools = TestBed.inject(ToolsService).getDebugTools();
      expect(tools).toContain(toolsProvider.debugTool);
    });

    it('should not include debug tool', () => {
      stateService.enableDebugTool$ = of(false);
      const tools = TestBed.inject(ToolsService).getDebugTools();
      expect(tools).not.toContain(toolsProvider.debugTool);
    });

    it('should include render pdf on canvas tool', () => {
      stateService.enableRenderPDFOnCanvas$ = of(true);
      const tools = TestBed.inject(ToolsService).getDebugTools();
      expect(tools).toContain(toolsProvider.renderPDFOnCanvas);
    });

    it('should not include render pdf on canvas tool', () => {
      stateService.enableRenderPDFOnCanvas$ = of(false);
      const tools = TestBed.inject(ToolsService).getDebugTools();
      expect(tools).not.toContain(toolsProvider.renderPDFOnCanvas);
    });
  });
});
