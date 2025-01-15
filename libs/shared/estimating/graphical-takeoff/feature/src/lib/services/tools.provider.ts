import { Injectable } from '@angular/core';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  COMMAND,
  CanvasCommand,
  MODES,
  TOOL_CATEGORY,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class ToolsProvider {
  constructor(private translocoService: TranslocoService) {}

  get zoomIn(): CanvasCommand {
    return {
      id: 'canvasToolZoomIn',
      type: TOOL_TYPE.simple,
      command: COMMAND.changeZoom,
      category: TOOL_CATEGORY.views,
      commandArgs: 1.25,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.zoomIn'),
      svgIcon: this.assetPath('zoom-in.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get zoomOut(): CanvasCommand {
    return {
      id: 'canvasToolZoomOut',
      type: TOOL_TYPE.simple,
      command: COMMAND.changeZoom,
      category: TOOL_CATEGORY.views,
      commandArgs: -1.25,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.zoomOut'),
      svgIcon: this.assetPath('zoom-out.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get pan(): CanvasCommand {
    return {
      id: 'canvasToolPan',
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleMode,
      commandArgs: MODES.pan,
      category: TOOL_CATEGORY.views,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.pan'),
      state: false,
      svgIcon: this.assetPath('pan.svg'),
      enabled: true,
      default: false,
      active: false,
      allowAnnotations: false,
      hotkey: KEY_BINDING_ACTION.pan,
    };
  }

  get select(): CanvasCommand {
    return {
      id: 'canvasToolSelect',
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleMode,
      commandArgs: MODES.select,
      category: TOOL_CATEGORY.views,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.select'),
      state: false,
      svgIcon: this.assetPath('select.svg'),
      enabled: true,
      default: true,
      active: true,
      allowAnnotations: true,
      hotkey: KEY_BINDING_ACTION.select,
    };
  }

  get actualSize(): CanvasCommand {
    return {
      id: 'canvasToolZoomActualSize',
      type: TOOL_TYPE.simple,
      command: COMMAND.setActualSize,
      category: TOOL_CATEGORY.views,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.actualSize'),
      svgIcon: this.assetPath('actual-size.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get fitToWindow(): CanvasCommand {
    return {
      id: 'canvasToolFitToWindow',
      type: TOOL_TYPE.simple,
      command: COMMAND.fitToViewport,
      category: TOOL_CATEGORY.views,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.fitToWindow'),
      svgIcon: this.assetPath('fitToWindow.svg'),
      enabled: true,
      active: false,
      hotkey: KEY_BINDING_ACTION.fitToWindow,
    };
  }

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
