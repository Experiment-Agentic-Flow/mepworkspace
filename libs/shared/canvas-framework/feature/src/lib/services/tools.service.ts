import { Injectable, OnDestroy } from '@angular/core';
import {
  CanvasCommand,
  CanvasCommandRequest,
  CANVAS_OBJECT_GROUP_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/canvas-framework/model';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Observable, of } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { ToolsProvider } from './tools.provider';

@Injectable({
  providedIn: 'root',
})
export class ToolsService implements OnDestroy {
  private enableDimensionTool = false;
  private enableArrowTool = false;
  private enableDrawingCompare = false;
  private enableHighlighterTool = false;
  private enableRectangularWorkspaceTool = false;
  private enablePolygonWorkspaceTool = false;
  private enableManualCountTool = false;
  private enableManualLinkedCountTool = false;
  private enableManualLinkedLengthTool = false;
  private enableLengthTool = false;
  private enableAutoCountTool = false;
  private enableAreaTool = false;
  private enableLegend = false;
  private enablePolarMode = false;
  private enableDebugTool = false;
  private enableLinkedViewTool = false;
  private enableAddersAndElevations = false;
  private isMeasurementSummary = false;
  private enableRenderPDFOnCanvas = false;
  alive = true;

  constructor(
    private toolsProvider: ToolsProvider,
    stateService: StateService,
    private translocoService: TranslocoService
  ) {
    stateService.enableDimensionTool$.pipe(takeWhile(() => this.alive)).subscribe((enableDimensionTool) => {
      this.enableDimensionTool = enableDimensionTool;
    });
    stateService.enableArrowTool$.pipe(takeWhile(() => this.alive)).subscribe((enableArrowTool) => {
      this.enableArrowTool = enableArrowTool;
    });
    stateService.enableHighlighterTool$.pipe(takeWhile(() => this.alive)).subscribe((enableHighlighterTool) => {
      this.enableHighlighterTool = enableHighlighterTool;
    });
    stateService.enableRectangularWorkspaceTool$
      .pipe(takeWhile(() => this.alive))
      .subscribe((enableRectangularWorkspaceTool) => {
        this.enableRectangularWorkspaceTool = enableRectangularWorkspaceTool;
      });
    stateService.enablePolygonWorkspaceTool$
      .pipe(takeWhile(() => this.alive))
      .subscribe((enablePolygonWorkspaceTool) => {
        this.enablePolygonWorkspaceTool = enablePolygonWorkspaceTool;
      });
    stateService.enableManualCountTool$.pipe(takeWhile(() => this.alive)).subscribe((enableManualCountTool) => {
      this.enableManualCountTool = enableManualCountTool;
    });
    stateService.enableLengthTool$.pipe(takeWhile(() => this.alive)).subscribe((enableLengthTool) => {
      this.enableLengthTool = enableLengthTool;
    });
    stateService.enableAutoCountTool$.pipe(takeWhile(() => this.alive)).subscribe((enableAutoCountTool) => {
      this.enableAutoCountTool = enableAutoCountTool;
    });
    stateService.enableAreaTool$.pipe(takeWhile(() => this.alive)).subscribe((enableAreaTool) => {
      this.enableAreaTool = enableAreaTool;
    });
    stateService.enableLegend$.pipe(takeWhile(() => this.alive)).subscribe((enableLegend) => {
      this.enableLegend = enableLegend;
    });
    stateService.enablePolarModeTool$.pipe(takeWhile(() => this.alive)).subscribe((enablePolarMode) => {
      this.enablePolarMode = enablePolarMode;
    });
    stateService.enableDrawingCompare$.pipe(takeWhile(() => this.alive)).subscribe((enableDrawingCompare) => {
      this.enableDrawingCompare = enableDrawingCompare;
    });
    stateService.enableManualLinkedCountTool$
      .pipe(takeWhile(() => this.alive))
      .subscribe((enableManualLinkedCountTool) => {
        this.enableManualLinkedCountTool = enableManualLinkedCountTool;
      });
    stateService.enableManualLinkedLengthTool$
      .pipe(takeWhile(() => this.alive))
      .subscribe((enableManualLinkedCountTool) => {
        this.enableManualLinkedLengthTool = enableManualLinkedCountTool;
      });
    stateService.enableDebugTool$.pipe(takeWhile(() => this.alive)).subscribe((enableDebugTool) => {
      this.enableDebugTool = enableDebugTool;
    });
    stateService.enableLinkedViewTool$.pipe(takeWhile(() => this.alive)).subscribe((enableLinkedViewTool) => {
      this.enableLinkedViewTool = enableLinkedViewTool;
    });
    stateService.enableAddersElevation$.pipe(takeWhile(() => this.alive)).subscribe((enableAddersElevation) => {
      this.enableAddersAndElevations = enableAddersElevation;
    });
    stateService.featureMeasurementSummary$.pipe(takeWhile(() => this.alive)).subscribe((featureMeasurementSummary) => {
      this.isMeasurementSummary = featureMeasurementSummary;
    });
    stateService.enableRenderPDFOnCanvas$.pipe(takeWhile(() => this.alive)).subscribe((enableRenderPDFOnCanvas) => {
      this.enableRenderPDFOnCanvas = enableRenderPDFOnCanvas;
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }

  buildCommand(request: CanvasCommandRequest): Observable<CanvasCommand> {
    let command = null;

    switch (request.command) {
      case COMMAND.startRun:
        command = this.buildAddTakeoffCommand(request.commandArgs);
        break;
      case COMMAND.endRun:
        command = this.buildEndTakeoffCommand();
        break;
      case COMMAND.cancelRun:
        command = this.buildCancelTakeoffCommand();
        break;
      case COMMAND.hideAnnotationsByTakeoffIdsOnCanvas:
        command = this.buildHideTakeoffsOnCanvasCommand(request.commandArgs);
        break;
      default:
        console.log('No handler for canvas command' + request.command);
        break;
    }
    return of(command);
  }

  // use this to create one off tool commands. move hard coded ones to here.
  buildSingleUseCommand(
    commandName: COMMAND,
    commandArgs,
    options = { displayName: commandName.toString(), cssIcon: 'far fa-meh' }
  ) {
    const command: CanvasCommand = {
      id: Guid.create().toString(), // single use commands need a guid so we can remove them easily after execution
      type: TOOL_TYPE.simple,
      command: commandName,
      commandArgs: commandArgs,
      category: TOOL_CATEGORY.singleUseCommand,
      name: options.displayName,
      cssIcon: options.cssIcon,
      enabled: true,
    };
    return command;
  }

  buildSimpleCommand(
    commandName: COMMAND,
    commandArgs,
    options = {
      displayName: 'command: ' + commandName,
      cssIcon: 'far fa-meh',
      executeImmediately: false,
      blocking: false,
    }
  ) {
    const command: CanvasCommand = {
      id: Guid.create().toString(), // simple commands need an id too
      type: TOOL_TYPE.simple,
      command: commandName,
      commandArgs: commandArgs,
      category: TOOL_CATEGORY.commands,
      name: options.displayName,
      cssIcon: options.cssIcon,
      executeImmediately: options.executeImmediately,
      blocking: options.blocking,
      enabled: true,
    };
    return command;
  }

  buildAddTakeoffCommand(commandArgs) {
    const toolArgs = {
      tool: this.createTakeoffArgs(commandArgs),
      command: COMMAND.drawAnnotation,
    };
    const command = this.buildSimpleCommand(COMMAND.changeTool, toolArgs, {
      displayName: 'command: add takeoff',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: true,
    });
    command.instructions = this.translocoService.translate('takeoff.addTakeoffText');
    return command;
  }

  buildEndTakeoffCommand() {
    const command = this.buildSimpleCommand(COMMAND.endRun, false, {
      displayName: 'endRun',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    return command;
  }

  buildCancelTakeoffCommand() {
    const command = this.buildSimpleCommand(COMMAND.cancelRun, null, {
      displayName: 'Cancel Run',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });

    return command;
  }

  buildHideTakeoffsOnCanvasCommand(takeoffIds: string[]) {
    const command = this.buildSimpleCommand(COMMAND.hideAnnotationsByTakeoffIdsOnCanvas, takeoffIds);
    return command;
  }

  validateTakeoffArgs(data) {
    return data.id && data.takeoffId && data.systemId && data.sizeId && data.type && data.systemColor;
  }

  createTakeoffArgs(data) {
    return {
      takeoffId: data.takeoffId ? data.takeoffId : Guid.create().toString(),
      groupId: data.id ? data.id : Guid.create().toString(),
      name: data.type === 'count' ? CANVAS_OBJECT_GROUP_TYPE.pointGroup : CANVAS_OBJECT_GROUP_TYPE.connectedLine,
      isAddition: !!data.isAddition,
      takeoffItem: { materialJointId: data.materialJointId, configuredSystemId: data.systemId },
      style: data.style ? data.style : undefined,
    };
  }

  public getStyleEditableObjectTypes() {
    return [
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
  }

  public getTextEditableObjectTypes() {
    return [CANVAS_OBJECT_GROUP_TYPE.rectangleWorkspace, CANVAS_OBJECT_GROUP_TYPE.stickyNote];
  }

  public getVertexEditableObjectTypes() {
    return [CANVAS_OBJECT_GROUP_TYPE.pointGroup, CANVAS_OBJECT_GROUP_TYPE.dimensionLine];
  }

  /**
   * @returns tools for **old** graphical takeoff
   */
  getTools(licenseType, detached) {
    let tools: Array<CanvasCommand> = [
      // View Tools
      {
        // Select Mode (default)
        id: 'canvasToolSelect',
        type: TOOL_TYPE.mode,
        command: COMMAND.changeMode,
        category: TOOL_CATEGORY.modes,
        name: 'Select',
        tool: { name: 'select' },
        cssIcon: 'fa fa-mouse-pointer',
        enabled: true,
        default: true,
        active: true,
        allowAnnotations: true,
        hotkey: KEY_BINDING_ACTION.select,
        order: 0,
      },
      {
        // Pan Mode
        id: 'canvasToolPan',
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleMode,
        category: TOOL_CATEGORY.views,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.pan'),
        onName: this.translocoService.translate('takeoff.footer.pan'),
        tool: { name: 'pan' },
        state: false,
        cssIcon: 'fas fa-arrows-alt',
        onCssIcon: 'fas fa-arrows-alt',
        offName: this.translocoService.translate('takeoff.footer.pan'),
        offCssIcon: 'fas fa-arrows-alt',
        offEnableTools: true,
        enabled: true,
        default: false,
        active: false,
        allowAnnotations: false,
        hotkey: KEY_BINDING_ACTION.pan,
        order: 2,
      },
      {
        // Zoom In
        id: 'canvasToolZoomIn',
        type: TOOL_TYPE.simple,
        command: COMMAND.changeZoom,
        category: TOOL_CATEGORY.views,
        commandArgs: 1.25,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.zoomIn'),
        tool: { step: 0.25, scalePage: false, scaleFull: false },
        cssIcon: 'fas fa-search-plus',
        enabled: true,
        active: false,
        hotkey: null,
        order: 3,
      },
      {
        // Zoom Out
        id: 'canvasToolZoomOut',
        type: TOOL_TYPE.simple,
        command: COMMAND.changeZoom,
        category: TOOL_CATEGORY.views,
        commandArgs: -1.25,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.zoomOut'),
        tool: { step: -0.25, scalePage: false, scaleFull: false },
        cssIcon: 'fas fa-search-minus',
        enabled: true,
        active: false,
        hotkey: null,
        order: 4,
      },
      {
        // Zoom Actual Size
        id: 'canvasToolZoomActualSize',
        type: TOOL_TYPE.simple,
        command: COMMAND.changeZoom,
        category: TOOL_CATEGORY.modes,
        executeImmediately: true,
        commandArgs: 0,
        name: 'Actual Size',
        tool: { step: null, scalePage: false, scaleFull: true },
        cssIcon: 'far fa-image',
        enabled: true,
        active: false,
        hotkey: null,
        order: 5,
      },

      {
        // Rectangle Annotation Tool
        id: 'canvasToolRectangle',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.rectangle'),
        tool: { name: 'rectangle' },
        cssIcon: 'far fa-square',
        enabled: true,
        active: false,
        hotkey: null,
        order: 14,
      },
      {
        // Circle Annotation Tool
        id: 'canvasToolCircle',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.circle'),
        tool: { name: 'circle' },
        cssIcon: 'far fa-circle',
        enabled: true,
        active: false,
        hotkey: null,
        order: 15,
      },
      {
        // Arrow Annotation Tool
        id: 'canvasToolArrow',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.arrow'),
        tool: { name: 'arrowLine' },
        cssIcon: 'fas fa-arrow-right',
        enabled: true,
        active: false,
        hotkey: null,
        order: 16,
      },
      {
        // Note Annotation Tool
        id: 'canvasToolNote',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.note'),
        tool: { name: 'stickyNote' },
        cssIcon: 'far fa-sticky-note',
        enabled: true,
        active: false,
        hotkey: null,
        order: 17,
      },
      {
        // Highlighter Annotation Tool
        id: 'canvasToolHighlighter',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.highlighter'),
        tool: { name: 'highlighter' },
        cssIcon: 'fas fa-highlighter',
        enabled: true,
        active: false,
        hotkey: null,
        order: 18,
      },
      {
        // Show/Hide Annotations
        id: 'canvasToolToggleAnnotations',
        type: TOOL_TYPE.toggle,
        command: COMMAND.toggleAnnotations,
        category: TOOL_CATEGORY.modes,
        name: 'Hide Annotations',
        cssIcon: 'far fa-eye-slash',
        offName: 'Hide Annotations',
        offCssIcon: 'far fa-eye-slash',
        offEnableTools: true,
        onName: 'Show Annotations',
        onCssIcon: 'far fa-eye',
        onEnableTools: false,
        state: false,
        active: false,
        hotkey: null,
        enabled: true,
        order: 21,
      },
    ];

    if (detached) {
      // need to remove takeoff Tools that require a signalR connection
      tools = tools.filter(function (obj) {
        return obj.takeoff !== true;
      });
    }

    return tools;
  }

  getNavigationTools() {
    const tools: CanvasCommand[] = [];

    tools.push(this.toolsProvider.select);
    tools.push(this.toolsProvider.pan);
    tools.push(this.toolsProvider.zoomIn);
    tools.push(this.toolsProvider.zoomOut);
    tools.push(this.toolsProvider.actualSize);
    tools.push(this.toolsProvider.fitToWindow);

    return tools;
  }

  /**
   * @param detached if true, excludes tools that cannot be used on a detached (secondary) window
   */
  getNonTakeoffTools(detached = false) {
    const tools: CanvasCommand[] = [];

    tools.push(this.toolsProvider.polygon);
    tools.push(this.toolsProvider.rectangle);
    tools.push(this.toolsProvider.circle);
    tools.push(this.toolsProvider.stickyNote);
    if (this.enableArrowTool) {
      tools.push(this.toolsProvider.arrow);
    }
    if (this.enableHighlighterTool) {
      tools.push(this.toolsProvider.highlighterLine);
      tools.push(this.toolsProvider.highlighter);
    }

    if (this.enableDimensionTool) {
      !detached && tools.push(this.toolsProvider.dimensionLine);
    }
    if (this.enableLinkedViewTool) {
      !detached && tools.push(this.toolsProvider.linkedView);
    }

    return tools;
  }

  getWorkspaceTools() {
    const tools: CanvasCommand[] = [];

    if (this.enableRectangularWorkspaceTool) {
      tools.push(this.toolsProvider.rectangleWorkspace);
    }
    if (this.enablePolygonWorkspaceTool) {
      tools.push(this.toolsProvider.polygonWorkspace);
    }

    return tools;
  }

  /**
   * @param detached if true, excludes tools that cannot be used on a detached (secondary) window
   */
  getTakeoffTools(detached = false) {
    const tools: CanvasCommand[] = [];

    if (this.enableAreaTool) {
      tools.push(this.toolsProvider.area);
    }
    if (this.enableManualCountTool) {
      tools.push(this.toolsProvider.pointGroup);
    }
    if (this.enableLengthTool) {
      tools.push(this.toolsProvider.connectedLine);
    }
    if (this.enableAutoCountTool) {
      !detached && tools.push(this.toolsProvider.autoCount);
    }

    return tools;
  }

  getAdditionTool(obj: any) {
    let tool: CanvasCommand;

    switch (obj.groupType) {
      case CANVAS_OBJECT_GROUP_TYPE.connectedLine: {
        tool = this.toolsProvider.connectedLine;
        break;
      }
      case CANVAS_OBJECT_GROUP_TYPE.pointGroup: {
        tool = this.toolsProvider.pointGroup;
        break;
      }
      case CANVAS_OBJECT_GROUP_TYPE.searchResults: {
        tool = this.toolsProvider.searchResults;
        break;
      }
    }
    if (tool) {
      tool.tool.isAddition = true;
      tool.tool.groupId = obj.groupId;
      tool.tool.style = {
        baseFill: obj.baseFill,
        baseStroke: obj.baseStroke,
        strokeWidth: obj.strokeWidth,
        linePattern: obj.linePattern,
        circleStyle: obj.circleStyle,
        radius: obj.radius,
        pointText: obj.pointText,
        layerId: obj.layerId,
        styleId: obj.styleId,
        opacity: obj.opacity,
      };
    }

    return tool;
  }

  /**
   * @param detached if true, excludes tools that cannot be used on a detached (secondary) window
   */
  getModeTools(detached = false): CanvasCommand[] {
    const tools: CanvasCommand[] = [];

    if (this.enableLegend) {
      !detached && tools.push(this.toolsProvider.legend);
    }
    tools.push(this.toolsProvider.toggleAnnotations);
    tools.push(this.toolsProvider.pointText);
    tools.push(this.toolsProvider.crosshair);
    if (this.enablePolarMode) {
      tools.push(this.toolsProvider.polar);
    }

    //!MW! Note: Moving Drawing Compare icon to getModeTools() changes its current position
    if (this.enableDrawingCompare) {
      tools.push(this.toolsProvider.drawingCompare);
    }

    return tools;
  }

  /**
   * @param detached if true, excludes tools that cannot be used on a detached (secondary) window
   */
  getShortcutTools(detached = false): CanvasCommand[] {
    const tools: CanvasCommand[] = [];

    tools.push(this.toolsProvider.cancelRun);
    tools.push(this.toolsProvider.copy);
    tools.push(this.toolsProvider.paste);
    tools.push(this.toolsProvider.undo);
    tools.push(this.toolsProvider.disconnect);
    tools.push(this.toolsProvider.uncount);
    tools.push(this.toolsProvider.combineTools([this.toolsProvider.uncount, this.toolsProvider.disconnect]));
    if (this.enablePolarMode) {
      tools.push(this.toolsProvider.togglePolarOverride);
      tools.push(this.toolsProvider.combineTools([this.toolsProvider.togglePolarOverride, this.toolsProvider.uncount]));
    }
    !detached && tools.push(this.toolsProvider.autoCountSearchTool);
    tools.push(this.toolsProvider.addToRun);
    !detached && tools.push(this.toolsProvider.nextDrawing);
    !detached && tools.push(this.toolsProvider.previousDrawing);
    !detached && tools.push(this.toolsProvider.previouslySelectedDrawing);
    !detached && tools.push(this.toolsProvider.nextSelectedDrawing);
    !detached && tools.push(this.toolsProvider.openLayerSelector);
    !detached && tools.push(this.toolsProvider.openStyleSelector);
    if (this.enableAddersAndElevations) {
      !detached && tools.push(this.toolsProvider.toggleAddersAndElevations);
    }

    return tools;
  }

  getDrawingTools(): CanvasCommand[] {
    const tools: CanvasCommand[] = [];

    //!MW! Note: Moving Drawing Compare icon to getModeTools() changes its current position
    // if (this.enableDrawingCompare) {
    //   tools.push(this.toolsProvider.drawingCompare);
    // }

    tools.push(this.toolsProvider.renameCurrentDrawing);
    if (this.isMeasurementSummary) {
      tools.push(this.toolsProvider.measurementSummary);
    }
    tools.push(this.toolsProvider.downloadActiveDrawing);
    return tools;
  }

  getDebugTools(): CanvasCommand[] {
    const tools: CanvasCommand[] = [];
    if (this.enableDebugTool) {
      tools.push(this.toolsProvider.debugTool);
    }
    if (this.enableRenderPDFOnCanvas) {
      tools.push(this.toolsProvider.renderPDFOnCanvas);
    }
    return tools;
  }

  getLinkedTakeoffTools(): CanvasCommand[] {
    const tools: CanvasCommand[] = [];

    if (this.enableManualLinkedCountTool) {
      tools.push(this.toolsProvider.linkedPointGroup);
    }
    if (this.enableManualLinkedLengthTool) {
      tools.push(this.toolsProvider.linkedConnectedLine);
    }

    return tools;
  }
}
