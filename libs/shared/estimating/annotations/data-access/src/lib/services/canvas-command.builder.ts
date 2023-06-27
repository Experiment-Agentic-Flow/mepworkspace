import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CanvasCommand,
  CanvasCommandRequest,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { Observable, of } from 'rxjs';

/**
 * @note Currently (Jun 2023) the `CanvasCommandBuilder` is used for the `annotations/data-access` library to provide
 * commands for the graphical takeoff canvas. This is not the appropriate place for it - this should probably be part of
 * `graphical-takeoff/data-access`, and also largely the concept of commands and providing via state is something that
 * needs revisiting.
 */
@Injectable({
  providedIn: 'root',
})
export class CanvasCommandBuilder {
  constructor(private translocoService: TranslocoService) {}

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
      name: this.getCanvasObjectGroupType(data.type),
      isAddition: !!data.isAddition,
      takeoffItem: { materialJointId: data.materialJointId, configuredSystemId: data.systemId },
      style: data.style ? data.style : undefined,
    };
  }

  getCanvasObjectGroupType(type: string): AnnotationGroupType {
    switch (type) {
      case 'count':
        return AnnotationGroupType.manualCountTakeoff;
      case 'area':
        return AnnotationGroupType.areaTakeoff;
      default:
        return AnnotationGroupType.lengthTakeoff;
    }
  }
}
