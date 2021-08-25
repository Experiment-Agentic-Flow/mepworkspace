import { Injectable, OnDestroy } from '@angular/core';
import { Guid } from 'guid-typescript';
import { of, Observable } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { TranslocoService } from '@ngneat/transloco';
import {
  CanvasCommandRequest,
  CanvasCommand,
  COMMAND,
  TOOL_TYPE,
  TOOL_CATEGORY,
  CANVAS_OBJECT_GROUP_TYPE,
  KEY_BINDING_ACTION,
  CANVAS_OBJECT_TYPE,
} from '@hcworkspace/data-models/estimate-models';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class ToolsService implements OnDestroy {
  private newCanvasFramework = false;
  private enableDimensionTool = false;
  private enableHighlighterTool = false;
  private enableRectangularWorkspaceTool = false;
  private enablePolygonWorkspaceTool = false;
  private enableManualCountTool = false;
  private enableLengthTool = false;
  alive = true;

  constructor(stateService: StateService, private translocoService: TranslocoService) {
    stateService.newCanvasFramework$.pipe(takeWhile(() => this.alive)).subscribe((newCanvas) => {
      this.newCanvasFramework = newCanvas;
    });
    stateService.enableDimensionTool$.pipe(takeWhile(() => this.alive)).subscribe((enableDimensionTool) => {
      this.enableDimensionTool = enableDimensionTool;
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
      case COMMAND.deleteByTakeoffId:
        command = this.buildDeleteTakeoffCommand(request.commandArgs);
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

  buildAddTakeoffCommand(data) {
    const styleArgs = this.createStyleArgs(data);
    const toolArgs = this.createTakeoffArgs(data, styleArgs);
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

  buildDeleteTakeoffCommand(takeoffId) {
    const command = this.buildSimpleCommand(COMMAND.deleteByTakeoffId, takeoffId, {
      displayName: 'Delete Takeoff',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    return command;
  }

  validateTakeoffArgs(data) {
    return data.id && data.takeoffId && data.systemId && data.sizeId && data.type && data.systemColor;
  }

  createTakeoffArgs(data, style) {
    const args = {
      takeoffId: data.takeoffId ? data.takeoffId : Guid.create().toString(),
      groupId: data.id ? data.id : Guid.create().toString(),
      name: data.type === 'count' ? CANVAS_OBJECT_GROUP_TYPE.pointGroup : CANVAS_OBJECT_GROUP_TYPE.connectedLine,
      isAddition: data.isAddition ? true : false,
      takeoffItem: { materialJointId: data.materialJointId, configuredSystemId: data.systemId },
      style: style,
    };
    return args;
  }

  createStyleArgs(data) {
    const args = {
      fill: data.systemColor,
      stroke: data.systemColor,
      vertexStroke: data.systemColor,
    };
    return args;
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
        enabled: true,
        active: false,
        hotkey: null,
        order: 18,
      },
      // {
      //   id:'99',
      //   type: TOOL_TYPE.simple,
      //   category: TOOL_CATEGORY.annotations,
      //   command: COMMAND.convertSVGStringToObject,
      //   commandArgs: '<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg"><polygon fill="#f45c42" stroke="#231F20" points="25.38379,478.72852 20.88379,478.72852 22.21729,444.89551 56.05029,445.89551 54.88379,479.89551 33.38379,479.06152 33.55029,476.89551 52.88379,477.56152 53.71729,447.89551 23.88379,446.89551 22.71729,476.22852 25.71729,476.72852 "/></svg>',
      //   name: 'SVG TEST',
      //   cssIcon: 'fas fa-user-ninja',
      //   svgIcon: null, // '/img/link.svg',
      //   enabled: false,
      //   active: false,
      //   hotkey: null,
      //   order: 99,
      //   takeoff: true
      // },
      // {
      //   // Linked View Annotation Tool
      //   id: '17',
      //   type: TOOL_TYPE.annotation,
      //   command: COMMAND.drawAnnotation,
      //   category: TOOL_CATEGORY.annotations,
      //   name: 'Linked View',
      //   tool: { name: 'linkedView', isAddition: false, groupId: '' },
      //   cssIcon: 'fas fa-link',
      //   svgIcon: null, // '/img/link.svg',
      //   enabled: false,
      //   active: false,
      //   hotkey: null,
      //   order: 20,
      //   takeoff: true
      // },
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
      // {
      //   // Show/Hide Shadows
      //   id: '19',
      //   type: TOOL_TYPE.toggle,
      //   command: COMMAND.toggleShadows,
      //   category: TOOL_CATEGORY.modes,
      //   name: 'Show Shadows',
      //   cssIcon: 'fas fa-adjust',
      //   offName: 'Show Shadows',
      //   offCssIcon: 'fas fa-adjust',
      //   offEnableTools: true,
      //   onName: 'Hide Shadows',
      //   onCssIcon: 'fa fa-circle',
      //   onEnableTools: false,
      //   state: false,
      //   active: false,
      //   hotkey: null,
      //   enabled: false,
      //   order: 22
      // },
      // {
      //   // Show/Hide Crosshair
      //   id: '20',
      //   type: TOOL_TYPE.toggle,
      //   command: COMMAND.toggleMode,
      //   category: TOOL_CATEGORY.modes,
      //   tool: { name: 'crosshair' },
      //   name: 'Show Crosshairs',
      //   cssIcon: 'fas fa-crosshairs',
      //   offName: 'Show Crosshairs',
      //   offCssIcon: 'fas fa-crosshairs',
      //   offEnableTools: true,
      //   onName: 'Hide Crosshairs',
      //   onCssIcon: 'fas fa-crosshairs',
      //   onEnableTools: false,
      //   state: false,
      //   active: false,
      //   hotkey: null,
      //   enabled: false,
      //   order: 23
      // },
      // {
      //   // Activate/Deactivate Polar Mode
      //   id: '21',
      //   type: TOOL_TYPE.toggle,
      //   command: COMMAND.togglePolar,
      //   category: TOOL_CATEGORY.modes,
      //   name: 'Activate Polar Mode',
      //   cssIcon: 'fas fa-drafting-compass',
      //   offName: 'Activate Polar Mode',
      //   offCssIcon: 'fas fa-drafting-compass',
      //   offEnableTools: true,
      //   onName: 'Deactivate Polar Mode',
      //   onCssIcon: 'fas fa-drafting-compass',
      //   svgIcon: null, // '/img/polar-mode.svg',
      //   onEnableTools: false,
      //   state: false,
      //   active: false,
      //   hotkey: null,
      //   enabled: false,
      //   order: 24
      // }
    ];
    // if this is a 'pro' license, add Auto Count

    // if (licenseType === 'pro') {

    //   tools.push({
    //     // Auto Count Annotation Tool
    //     id: '22',
    //     type: TOOL_TYPE.annotation,
    //     command: COMMAND.drawAnnotation,
    //     category: TOOL_CATEGORY.annotations,
    //     name: 'Auto Count',
    //     tool: { name: 'autocount' },
    //     cssIcon: 'fas fa-search',
    //     svgIcon: null,
    //     enabled: true,
    //     active: false,
    //     hotkey: KEY_BINDING_ACTION.search,
    //     order: 11
    //   });
    // }

    if (detached) {
      // need to remove takeoff Tools that require a signalR connection
      tools = tools.filter(function (obj) {
        return obj.takeoff !== true;
      });
    }

    return tools;
  }

  /**
   * @returns tools for **new** graphical takeoff
   */
  getCanvasTools() {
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
        svgIcon: null,
        enabled: true,
        default: true,
        active: true,
        allowAnnotations: true,
        hotkey: KEY_BINDING_ACTION.select,
        order: 0,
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
        cssIcon: 'ticons ticons-zoom_in',
        svgIcon: null,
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
        cssIcon: 'ticons ticons-zoom_out',
        svgIcon: null,
        enabled: true,
        active: false,
        hotkey: null,
        order: 4,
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
        cssIcon: 'ticons ticons-move',
        onCssIcon: 'ticons ticons-move',
        offName: this.translocoService.translate('takeoff.footer.pan'),
        offCssIcon: 'ticons ticons-move',
        offEnableTools: true,
        svgIcon: null,
        enabled: true,
        default: false,
        active: false,
        allowAnnotations: false,
        hotkey: KEY_BINDING_ACTION.pan,
        order: 2,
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
        svgIcon: null,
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
        svgIcon: null,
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
        svgIcon: null,
        enabled: true,
        active: false,
        hotkey: null,
        order: 15,
      },
      // Disabled as per HON-7822. Not yet implemented.
      // {
      //   // Arrow Annotation Tool
      //   id: 'canvasToolArrow',
      //   type: TOOL_TYPE.annotation,
      //   command: COMMAND.drawAnnotation,
      //   category: TOOL_CATEGORY.annotations,
      //   executeImmediately: true,
      //   name: this.translocoService.translate('takeoff.footer.arrow'),
      //   tool: { name: 'arrowLine' },
      //   cssIcon: 'ticons ticons-arrow_forward',
      //   svgIcon: null,
      //   enabled: true,
      //   active: false,
      //   hotkey: null,
      //   order: 16
      // },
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
        svgIcon: null,
        enabled: true,
        active: false,
        hotkey: null,
        order: 17,
      },
      // Disabled as per HON-7822. Not yet implemented.
      // {
      //   // Highlighter Annotation Tool
      //   id: 'canvasToolHighlighter',
      //   type: TOOL_TYPE.annotation,
      //   command: COMMAND.drawAnnotation,
      //   category: TOOL_CATEGORY.annotations,
      //   executeImmediately: true,
      //   name: this.translocoService.translate('takeoff.footer.highlighter'),
      //   tool: { name: 'highlighter' },
      //   cssIcon: 'fas fa-highlighter',
      //   svgIcon: null,
      //   enabled: true,
      //   active: false,
      //   hotkey: null,
      //   order: 18
      // },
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

    if (this.newCanvasFramework) {
      tools.push({
        id: 'canvasToolPolygon',
        type: TOOL_TYPE.annotation,
        command: COMMAND.drawAnnotation,
        category: TOOL_CATEGORY.annotations,
        executeImmediately: true,
        name: this.translocoService.translate('takeoff.footer.polygon'),
        tool: { name: CANVAS_OBJECT_GROUP_TYPE.connectedPolygon },
        cssIcon: 'fas fa-draw-polygon',
        enabled: true,
        active: false,
        hotkey: KEY_BINDING_ACTION.polygon,
        order: 13, // TODO: order is not used
      });

      if (this.enableDimensionTool) {
        tools.push({
          id: 'canvasToolDimensionLine',
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          executeImmediately: true,
          name: this.translocoService.translate('takeoff.footer.dimension'),
          tool: { name: CANVAS_OBJECT_GROUP_TYPE.dimensionLine },
          cssIcon: 'fas fa-ruler-combined',
          enabled: true,
          active: false,
          order: 19,
        });
      }

      if (this.enableHighlighterTool) {
        tools.push({
          id: 'canvasHighlighterLine',
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          executeImmediately: true,
          name: this.translocoService.translate('takeoff.footer.highlighter'),
          tool: { name: CANVAS_OBJECT_GROUP_TYPE.highlighterLine },
          cssIcon: 'fas fa-highlighter',
          enabled: true,
          active: false,
          order: 181,
        });

        tools.push({
          id: 'canvasFreeHandHighlighter',
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          executeImmediately: true,
          name: this.translocoService.translate('takeoff.footer.freeHandHighlighter'),
          tool: { name: CANVAS_OBJECT_GROUP_TYPE.highlighter },
          cssIcon: 'fas fa-highlighter',
          enabled: true,
          active: false,
          order: 182,
        });
      }

      if (this.enableRectangularWorkspaceTool) {
        tools.push({
          id: 'canvasRectangleWorkspace',
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          executeImmediately: true,
          name: this.translocoService.translate('takeoff.footer.rectangleWorkspace'),
          tool: {
            name: 'rectangleWorkspace',
            style: {
              label: this.translocoService.translate('canvas.rectangleWorkspaceLabel'),
            },
          },
          cssIcon: 'fa fa-object-group',
          enabled: true,
          active: false,
          order: 80,
        });
      }

      if (this.enablePolygonWorkspaceTool) {
        tools.push({
          id: 'canvasPolygonWorkspace',
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          executeImmediately: true,
          name: this.translocoService.translate('takeoff.footer.polygonWorkspace'),
          tool: {
            name: 'polygonWorkspace',
            style: {
              label: this.translocoService.translate('canvas.polygonWorkspaceLabel'),
            },
          },
          cssIcon: 'fa fa-draw-polygon',
          enabled: true,
          active: false,
          order: 90,
        });
      }

      if (this.enableManualCountTool) {
        tools.push({
          id: 'canvasToolManualCount',
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          executeImmediately: true,
          name: this.translocoService.translate('takeoff.footer.count'),
          tool: {
            name: CANVAS_OBJECT_GROUP_TYPE.pointGroup,
            isAddition: false,
            groupId: '',
          },
          cssIcon: 'fas fa-grip-horizontal',
          enabled: true,
          active: false,
          hotkey: KEY_BINDING_ACTION.count,
          order: 9,
          //takeoff: true,
        });
      }

      if (this.enableLengthTool) {
        tools.push({
          // Length Annotation Tool
          id: 'canvasToolLength',
          type: TOOL_TYPE.annotation,
          command: COMMAND.drawAnnotation,
          category: TOOL_CATEGORY.annotations,
          executeImmediately: true,
          name: this.translocoService.translate('takeoff.footer.length'),
          tool: {
            name: CANVAS_OBJECT_GROUP_TYPE.connectedLine,
            isAddition: false,
            groupId: '',
            hoverCursor: 'default',
          },
          cssIcon: 'fas fa-share-alt',
          svgIcon: null,
          enabled: true,
          active: false,
          hotkey: KEY_BINDING_ACTION.length,
          order: 10,
          //takeoff: true,
        });
      }
    }

    return tools;
  }
}
