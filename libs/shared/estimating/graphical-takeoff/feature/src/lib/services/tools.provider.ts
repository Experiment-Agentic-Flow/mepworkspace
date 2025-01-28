import { Injectable } from '@angular/core';
import {
  COMMAND,
  CanvasCommand,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';

@Injectable({
  providedIn: 'root',
})
export class ToolsProvider {
  get debugTool(): CanvasCommand {
    return {
      id: 'canvasToolDebugTool',
      type: TOOL_TYPE.debug,
      command: COMMAND.toggleDebugTools,
      category: TOOL_CATEGORY.debug,
      executeImmediately: true,
      name: 'Debug Tools',
      svgIcon: this.assetPath('build.svg'),
      enabled: true,
      active: false,
    };
  }

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }
}
