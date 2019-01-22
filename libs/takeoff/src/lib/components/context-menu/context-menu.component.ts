import {
  Component,
  OnInit,
  Input,
  OnChanges,
  ViewChild,
  TemplateRef,
  Output,
  EventEmitter
} from '@angular/core';
import {
  CanvasCommand,
  TOOL_TYPE,
  COMMAND,
  KEY_BINDING_ACTION,
  TOOL_CATEGORY,
  ToolsService
} from '@hcworkspace/persist';

@Component({
  selector: 'mep-context-menu',
  templateUrl: './context-menu.component.html',
  styleUrls: ['./context-menu.component.css']
})
export class ContextMenuComponent implements OnInit, OnChanges {
  @Input() position: any;
  @Input() display: boolean;
  @Input() selection: any;
  @Input() tools: any;

  @Output() contextMenuEvent = new EventEmitter<CanvasCommand>();

  @ViewChild('runActiveTemplate')
  runActiveTemplate: TemplateRef<any>;
  @ViewChild('canvasToolsTemplate')
  canvasToolsTemplate: TemplateRef<any>;
  @ViewChild('takeoffSelectedTemplate')
  takeoffSelectedTemplate: TemplateRef<any>;

  activeTemplate = '';
  supportsAddToRun = false;
  supportsMulti = false;
  linkPending = false;
  elevation = 0;

  constructor(    private toolsService: ToolsService) {}

  innerCtx = {};

  ngOnInit() {
    if (this.selection) {
      this.readContext(this.selection, this.tools);
    }
  }

  ngOnChanges() {
    if (this.selection) {
      this.readContext(this.selection, this.tools);
    }
  }

  readContext(contextInfo, tools) {
    // couldnt set the ()Input contextInfo directly to the context passed into the template, have to wrap it in another object
    this.innerCtx = { contextInfo: contextInfo, tools: tools };
    this.supportsAddToRun = this.supportsMulti =
    contextInfo.runType === 'connectedLine' ||
    contextInfo.runType === 'pointGroup'
      ? true
      : false;

    if (contextInfo.activeRun) {
      this.activeTemplate = 'runActiveTemplate';
    } else if (contextInfo.objects && contextInfo.objects.length > 0) {
      this.activeTemplate = 'takeoffSelectedTemplate';

    } else {
      this.activeTemplate = 'canvasToolsTemplate';
    }
  }

  getActiveTemplate() {
    switch (this.activeTemplate) {
      case 'runActiveTemplate':
        return this.runActiveTemplate;
      case 'takeoffSelectedTemplate':
        return this.takeoffSelectedTemplate;
      case 'canvasToolsTemplate':
        return this.canvasToolsTemplate;
      default:
        return this.canvasToolsTemplate;
    }
  }

  activateTool(tool, $event) {
    this.contextMenuEvent.emit(tool);
    this.display = false;
  }

  addToRun(contextInfo) {
    if (contextInfo.objects && contextInfo.objects.length > 0) {
      const existingRun = contextInfo.objects[0];
      const runInfo = {
        id: existingRun.groupId,
        takeoffId: existingRun.takeoffId,
        name: existingRun.type,
        isAddition: true,
        takeoffItem: existingRun.takeoffItem,
        systemColor: existingRun.baseFill
      }
      // TODO use toolsService to generate command, move to takeoff.component
      const command = this.toolsService.buildAddTakeoffCommand(runInfo);
      // const tool: CanvasCommand = {
      //   id: '9',
      //   type: TOOL_TYPE.annotation,
      //   command: COMMAND.drawAnnotation,
      //   category: TOOL_CATEGORY.annotations,
      //   name: 'Length',
      //   tool: {
      //     name: existingRun.groupType,
      //     isAddition: true,
      //     groupId: existingRun.groupId,
      //     takeoffId: existingRun.takeoffId,
      //     takeoffItem: existingRun.takeoffItem,
      //     hoverCursor: 'default'
      //   },
      //   cssIcon: 'lcc lcc-length',
      //   svgIcon: null,
      //   enabled: true,
      //   active: false,
      //   hotkey: KEY_BINDING_ACTION.length,
      //   order: 10,
      //   takeoff: true
      // };
      this.contextMenuEvent.emit(command);
      this.display = false;
    }
  }

  endRun() {
    const event: CanvasCommand = {
      // Select Mode (default)
      id: '0',
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.commands,
      command: COMMAND.endRun,
      executeImmediately: true,
      commandArgs: false,
      name: 'End Run',
      tool: {},
      cssIcon: 'lcc lcc-select',
      svgIcon: null,
      enabled: true,
      default: true,
      active: true,
      allowAnnotations: true,
      hotkey: KEY_BINDING_ACTION.endRun,
      order: 0
    };

    this.contextMenuEvent.emit(event);
    this.display = false;
  }

  cancelRun() {
    const event: CanvasCommand = {
      id: '1',
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.commands,
      command: COMMAND.cancelRun,
      commandArgs: false,
      name: 'Cancel Run',
      enabled: true,
      hotkey: KEY_BINDING_ACTION.cancelRun,
      order: 0
    };
    this.contextMenuEvent.emit(event);
    this.display = false;
  }

  setElevation(elevation) {
    const event: CanvasCommand = {
      id: '1',
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.commands,
      command: COMMAND.setElevation,
      commandArgs: elevation,
      name: 'Cancel Run',
      enabled: true,
      hotkey: KEY_BINDING_ACTION.setElevation,
      order: 0
    };
    this.contextMenuEvent.emit(event);
    this.display = false;
  }

  multiPageRun() {
    const event: CanvasCommand = {
      // Select Mode (default)
      id: '0',
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.commands,
      command: COMMAND.endRun,
      commandArgs: {continueRun: true},
      name: 'End Run',
      tool: {},
      cssIcon: 'lcc lcc-select',
      svgIcon: null,
      enabled: true,
      default: true,
      active: true,
      allowAnnotations: true,
      hotkey: KEY_BINDING_ACTION.endRun,
      order: 0
    };

    this.contextMenuEvent.emit(event);
    this.display = false;
  }

  checkForMultipageLinks(objects) {
    let hasLink = false;
    for (const idx in objects) {
      if (objects.hasOwnProperty(idx)) {
        if (objects[idx].multiDrawingLink) {
          hasLink = true;
        }
      }
    }
    return hasLink;
  }
}
