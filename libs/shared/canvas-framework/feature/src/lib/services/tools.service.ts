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
  private enableManualCountTool = false;
  private enableLengthTool = false;
  private enableAutoCountTool = false;
  private enableAutomateTakeoff = false;
  private enableAreaTool = false;
  private enableLegend = false;
  private enableDebugTool = false;
  private enableAddersAndElevations = false;
  private isMeasurementSummary = false;
  alive = true;

  constructor(
    private toolsProvider: ToolsProvider,
    stateService: StateService,
    private translocoService: TranslocoService
  ) {
    stateService.enableManualCountTool$.pipe(takeWhile(() => this.alive)).subscribe((enableManualCountTool) => {
      this.enableManualCountTool = enableManualCountTool;
    });
    stateService.enableLengthTool$.pipe(takeWhile(() => this.alive)).subscribe((enableLengthTool) => {
      this.enableLengthTool = enableLengthTool;
    });
    stateService.enableAutoCountTool$.pipe(takeWhile(() => this.alive)).subscribe((enableAutoCountTool) => {
      this.enableAutoCountTool = enableAutoCountTool;
    });
    stateService.enableAutomateTakeoffTool$.pipe(takeWhile(() => this.alive)).subscribe((enableAutomateTakeoff) => {
      this.enableAutomateTakeoff = enableAutomateTakeoff;
    });
    stateService.enableAreaTool$.pipe(takeWhile(() => this.alive)).subscribe((enableAreaTool) => {
      this.enableAreaTool = enableAreaTool;
    });
    stateService.enableLegend$.pipe(takeWhile(() => this.alive)).subscribe((enableLegend) => {
      this.enableLegend = enableLegend;
    });
    stateService.enableDebugTool$.pipe(takeWhile(() => this.alive)).subscribe((enableDebugTool) => {
      this.enableDebugTool = enableDebugTool;
    });
    stateService.enableAddersElevation$.pipe(takeWhile(() => this.alive)).subscribe((enableAddersElevation) => {
      this.enableAddersAndElevations = enableAddersElevation;
    });
    stateService.featureMeasurementSummary$.pipe(takeWhile(() => this.alive)).subscribe((featureMeasurementSummary) => {
      this.isMeasurementSummary = featureMeasurementSummary;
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
    tools.push(this.toolsProvider.arrow);
    tools.push(this.toolsProvider.highlighterLine);
    tools.push(this.toolsProvider.highlighter);

    !detached && tools.push(this.toolsProvider.dimensionLine);

    !detached && tools.push(this.toolsProvider.linkedView);

    return tools;
  }

  getWorkspaceTools() {
    const tools: CanvasCommand[] = [];

    tools.push(this.toolsProvider.rectangleWorkspace);
    tools.push(this.toolsProvider.polygonWorkspace);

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
    if (this.enableAutomateTakeoff) {
      !detached && tools.push(this.toolsProvider.automateTakeoff);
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
    tools.push(this.toolsProvider.polar);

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
    tools.push(this.toolsProvider.togglePolarOverride);
    tools.push(this.toolsProvider.combineTools([this.toolsProvider.togglePolarOverride, this.toolsProvider.uncount]));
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
    tools.push(this.toolsProvider.drawingCompare);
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

    return tools;
  }
 
}
