import { Injectable } from '@angular/core';
import {
  CanvasCommand,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { Guid } from 'guid-typescript';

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
  buildSimpleCommand(
    commandName: COMMAND,
    commandArgs,
    options = {
      displayName: 'command: ' + commandName,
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
      executeImmediately: options.executeImmediately,
      blocking: options.blocking,
      enabled: true,
    };
    return command;
  }
}
