import { Component, OnInit } from '@angular/core';
import { ToolsService } from '@hcworkspace/canvas';
import { CanvasCommand, CANVAS_CALLBACK, CanvasCommandRequest, COMMAND, KEY_BINDING_ACTION, TOOL_TYPE, TOOL_CATEGORY } from '@hcworkspace/data-models/estimate-models';
import { Guid } from 'guid-typescript';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

@Component({
  selector: 'mep-symbol-points',
  templateUrl: './symbol-points.component.html',
  styleUrls: ['./symbol-points.component.scss']
})
export class SymbolPointsComponent implements OnInit {
  activeCommand: CanvasCommand = null;
  toolsPrimary: Array<CanvasCommand> = null;
  toolsSecondary: Array<CanvasCommand> = null;
  activeUserSettings = null;
  appSettings = null;
  activeAnnotations = null;
  activeDrawing = null;
  currentRotation = 0;
  contextInfo = null;
  displayContext = false;
  contextPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible'
  };
  loading = false;
  activeRun: any;

  content: SafeHtml;

  private systemColor = 'rgba(20, 20, 60)';

  constructor(private toolsService: ToolsService, private sanitizer: DomSanitizer) {}

  ngOnInit() {
    this.setContent(`<svg></svg>`);

    this.toolsPrimary = this.getToolsPrimary();
    this.toolsPrimary.forEach(x => x.enabled = true);
    this.toolsSecondary = this.getToolsSecondary();
    this.toolsSecondary.forEach(x => x.enabled = false);

    //default app settings
    this.appSettings = {
      drawingId: '',
      drawingName: '',
      jobId: '',
      jobName: '',
      activeUser: '',
      detached: false,
      activeIndustry: '',
      activeLayer: '',
      drawingPosition: {
        rotate: 0,
        scale: 1,
        x: 0,
        y: 0,
        xr: 0,
        yr: 0,
        width: 1680,
        height: 1000,
        loaded: true
      }
    }

    this.activeUserSettings = this.getDefaultUserSettings('userId');
  }

  private setContent(content: string) {
    this.content = this.sanitizer.bypassSecurityTrustHtml(`<svg>${content}</svg>`);
  }

  private getToolsPrimary(): CanvasCommand[] {
    return [
      {
        id: 'symbol-point_brush',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.commands,
        cssIcon: 'fa fa-paint-brush',
        tool: 'brush',
      },
      {
        id: 'symbol-point_connectedLine',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.commands,
        cssIcon: 'fa fa-share-alt',
        tool: 'connectedLine',
      },
    ];
  }

  private getToolsSecondary(): CanvasCommand[] {
    return [
      {
        id: 'symbol-point_undo',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.commands,
        cssIcon: 'fa fa-rotate-left',
        command: null, //TODO: undo
      },
      {
        id: 'symbol-point_redo',
        type: TOOL_TYPE.simple,
        category: TOOL_CATEGORY.commands,
        cssIcon: 'fa fa-rotate-right',
        command: null, //TODO: redo
      },
    ];
  }

  onPrimaryToolSelected(activeCommand: CanvasCommand) {
    this.onToolSelected(activeCommand, this.toolsPrimary);
  }

  onSecondaryToolSelected(activeCommand: CanvasCommand) {
    this.onToolSelected(activeCommand, this.toolsSecondary);
  }

  private onToolSelected(activeCommand: CanvasCommand, toolset: CanvasCommand[]) {
    console.log('Tool selected; command:', activeCommand);

    const found: CanvasCommand = toolset.find(x => x.id === activeCommand.id);
    if (!found) {
      // TODO: handle without console
      console.warn('Active command not found', activeCommand);
      return;
    }

    const commandRequest: CanvasCommandRequest = {
      command: COMMAND.startRun,
      commandArgs: {
        systemColor: this.systemColor,
        id: Guid.create().toString(),
        name: found.tool,
        takeoffId: Guid.create().toString(),
      },
      message: 'start symbol point run',
    };
    this.processCommandRequest(commandRequest);
  }

//TODO MOVE DEFAULTS TO THE CANVAS
  getDefaultKeybindings() {
    const bindings = {};
    bindings[KEY_BINDING_ACTION.pan] = 'p';
    bindings[KEY_BINDING_ACTION.select] = 's';
    bindings[KEY_BINDING_ACTION.count] = 'c';
    bindings[KEY_BINDING_ACTION.length] = 'l';
    bindings[KEY_BINDING_ACTION.polygon] = 'a';
    bindings[KEY_BINDING_ACTION.search] = 'f';
    bindings[KEY_BINDING_ACTION.disconnect] = 'g';
    bindings[KEY_BINDING_ACTION.uncount] = 'Shift';
    bindings[KEY_BINDING_ACTION.adder] = 'Space';
    bindings[KEY_BINDING_ACTION.polar] = 'Control';
    return bindings;
  }

  getDefaultUserSettings(userId) {
    const userSettings = {
      userId: userId,
      activeIndustry: 0,
      activeJobid: '',
      activeDrawingid: '',
      activeLayerId: '',
      activeStyleId: '',
      drawingPosition: '',
      shadowsEnabled: false,
      adderValue: 0,
      showOnDrawing: true,
      keybindings: this.getDefaultKeybindings(),
      snapAngles: this.getSnapAngles(45)
    };

    return userSettings;
  }

  getSnapAngles(interval) {
    const snapAngles = [];
    for (let i = 0; i <= 360; i += interval) {
      snapAngles.push(i);
    }

    return snapAngles;
  }

  // canvas component Output() event handlers
  onDataChanged(event: any) {
    if (event && event.action !== null) {
      switch (event.action) {
        case 'save':
          break;
        case 'delete':
          break;
        default:
          console.log('Invalid data action');
      }
    }
  }

  onInputRequired(event: any) {}

  onNotifyUser(event: { name: CANVAS_CALLBACK; data: any }) {
    if (!event) return;

    switch (event.name) {
      case CANVAS_CALLBACK.openContextMenuCallBack:
        this.openContextMenu(event.data);
        break;
      case CANVAS_CALLBACK.closeContextMenuCallBack:
        this.closeContextMenu();
        break;
      case CANVAS_CALLBACK.toolChangedCallBack:
        this.handleToolChanged(event);
        break;
      case CANVAS_CALLBACK.cancelRunCallBack:
        //notify('Run cancelled', 'info', 2000);
        break;
      case CANVAS_CALLBACK.startLoadScreenCallBack:
        this.loading = true;
        console.log('loading started');
        break;
      case CANVAS_CALLBACK.completeLoadScreenCallBack:
        this.loading = false;
        console.log('loading ended');
        break;
      case CANVAS_CALLBACK.getCurrentRunCallBack:
        this.svgExport();
        this.activeRun = event.data.currentRun;
        break;
      case CANVAS_CALLBACK.svgExportedCallback:
        if (event.data && event.data.svg) {
          this.setContent(event.data.svg);
        }
        break;
      case CANVAS_CALLBACK.displayTooltipCallBack:
        // ignored
        break;
      default:
        console.log('No handler for canvas notify callback: ' + event.name);
        break;
    }
  }

  private svgExport() {
    this.setActiveCommand({
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.commands,
      command: COMMAND.svgExport,
    }, 'export svg for symbol point');
  }

  handleToolChanged(event) {
    //placeholder
  }

  openContextMenu(event) {
    this.contextInfo = event.contextInfo;
    this.contextPosition.left = event.contextInfo.clickPoint.x + 'px';
    this.contextPosition.top = event.contextInfo.clickPoint.y + 'px';
    this.displayContext = true;
  }

  closeContextMenu() {
    this.displayContext = false;
  }

  onContextMenuEvent(request: CanvasCommandRequest) {
    this.processCommandRequest(request);
  }

  processCommandRequest(request: CanvasCommandRequest) {
    let command = null;

    switch (request.command) {
      case COMMAND.startRun:
        command = this.toolsService.buildSimpleCommand(
          COMMAND.changeTool,
          request.commandArgs
        );
        break;

      case COMMAND.endRun:
        command = this.toolsService.buildEndTakeoffCommand();
        break;

      case COMMAND.cancelRun:
        command = this.toolsService.buildCancelTakeoffCommand();
        break;

      case COMMAND.deleteByTakeoffId:
        command = this.toolsService.buildDeleteTakeoffCommand(request.commandArgs);
        break;

      default:
        console.log('No handler for ticksheet canvas event' + request.command);
        break;
    }

    if (command) this.setActiveCommand(command, request.message);
  }

  setActiveCommand(command: CanvasCommand, message) {
    if (!command) {
      return;
    }
    if (message) command.instructions = message;

    this.activeCommand = command;
  }
}
