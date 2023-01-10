import { Injectable } from '@angular/core';
import {
  CanvasCommand,
  CANVAS_OBJECT_GROUP_TYPE,
  COMMAND,
  TOOL_CATEGORY,
  TOOL_TYPE
} from '@hcworkspace/shared/canvas-framework/model';
import { MODES, TOOLS } from '@hcworkspace/shared/canvas-framework/util';
import { ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { TranslocoService } from '@ngneat/transloco';
import { StateService } from '../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class ToolsProvider {
  constructor(private translocoService: TranslocoService, private stateService: StateService) {}

  get zoomIn(): CanvasCommand {
    return {
      id: 'canvasToolZoomIn',
      type: TOOL_TYPE.simple,
      command: COMMAND.changeZoom,
      category: TOOL_CATEGORY.views,
      commandArgs: 1.25,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.zoomIn'),
      tool: { step: 0.25, scalePage: false, scaleFull: false },
      cssIcon: 'ticons ticons-zoom_in',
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
      tool: { step: -0.25, scalePage: false, scaleFull: false },
      cssIcon: 'ticons ticons-zoom_out',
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
      category: TOOL_CATEGORY.views,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.pan'),
      tool: { name: MODES.pan },
      state: false,
      cssIcon: 'ticons ticons-hand',
      enabled: true,
      default: false,
      active: false,
      allowAnnotations: false,
      hotkey: KEY_BINDING_ACTION.pan,
    };
  }

  get openDrawingsPanel(): CanvasCommand {
    return {
      id: 'openDrawingsPanel',
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleMode,
      category: TOOL_CATEGORY.drawing,
      executeImmediately: true,
      name: 'openDrawingsPanel',
      tool: { name: TOOLS.openDrawingsPanel },
      state: false,
      svgIcon: this.assetPath('rename-drawing.svg'),
      enabled: true,
      default: true,
      active: true,
    };
  }
  
  get select(): CanvasCommand {
    return {
      id: 'canvasToolSelect',
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleMode,
      category: TOOL_CATEGORY.views,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.select'),
      tool: { name: MODES.select },
      state: false,
      cssIcon: 'ticons ticons-select_single',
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
      cssIcon: 'ticons ticons-crop_original',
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

  get rectangle(): CanvasCommand {
    return {
      id: 'canvasToolRectangle',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.rectangle'),
      tool: { name: 'rectangle' },
      cssIcon: 'ticons ticons-draw_rectangle',
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get circle(): CanvasCommand {
    return {
      id: 'canvasToolCircle',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.circle'),
      tool: { name: 'circle' },
      cssIcon: 'ticons ticons-draw_circle',
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get stickyNote(): CanvasCommand {
    return {
      id: 'canvasToolNote',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.note'),
      tool: { name: 'stickyNote' },
      svgIcon: this.assetPath('stickyNote.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get polygon(): CanvasCommand {
    return {
      id: 'canvasToolPolygon',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.polygon'),
      tool: { name: CANVAS_OBJECT_GROUP_TYPE.connectedPolygon },
      svgIcon: this.assetPath('polygon.svg'),
      enabled: true,
      active: false,
      hotkey: KEY_BINDING_ACTION.polygon,
    };
  }

  get area(): CanvasCommand {
    return {
      id: 'canvasToolArea',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.area'),
      tool: { name: CANVAS_OBJECT_GROUP_TYPE.areaAnnotation },
      svgIcon: this.assetPath('area.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get dimensionLine(): CanvasCommand {
    return {
      id: 'canvasToolDimensionLine',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.dimension'),
      tool: { name: CANVAS_OBJECT_GROUP_TYPE.dimensionLine },
      cssIcon: 'ticons ticons-measure_up',
      enabled: true,
      active: false,
    };
  }

  get arrow(): CanvasCommand {
    return {
      id: 'canvasToolArrow',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.arrow'),
      tool: { name: CANVAS_OBJECT_GROUP_TYPE.arrowLine },
      cssIcon: 'ticons ticons-arrow_forward',
      enabled: true,
      active: false,
    };
  }

  get highlighterLine(): CanvasCommand {
    return {
      id: 'canvasHighlighterLine',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.highlighter'),
      tool: { name: CANVAS_OBJECT_GROUP_TYPE.highlighterLine },
      svgIcon: this.assetPath('highlighterLine.svg'),
      enabled: true,
      active: false,
    };
  }

  get linkedView(): CanvasCommand {
    return {
      id: 'canvasLinkedView',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.linkedView'),
      tool: {
        name: CANVAS_OBJECT_GROUP_TYPE.linkedView,
        pointStyleSVG: this.assetPath('play2.svg'),
      },
      cssIcon: 'ticons ticons-link',
      enabled: true,
      active: false,
    };
  }

  get highlighter(): CanvasCommand {
    return {
      id: 'canvasFreeHandHighlighter',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.freeHandHighlighter'),
      tool: { name: CANVAS_OBJECT_GROUP_TYPE.highlighter },
      svgIcon: this.assetPath('highlighterFreehand.svg'),
      enabled: true,
      active: false,
    };
  }

  get manualDrawingAlign() {
    return {
      id: 'manualDrawingAlign',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: 'Manual Align Drawing',
      tool: {
        name: CANVAS_OBJECT_GROUP_TYPE.pointGroupDrawingCompare,
        pointStyleSVG: this.assetPath('gps_fixed.svg'),
        drawingCompare: true,
      },
      svgIcon: '',
      enabled: true,
      active: false,
    };
  }

  get rectangleWorkspace(): CanvasCommand {
    return {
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
      cssIcon: 'ticons ticons-select_assembly',
      enabled: true,
      active: false,
    };
  }

  get openLayerSelector(): CanvasCommand {
    return {
      id: 'setActiveLayer',
      type: TOOL_TYPE.toggle,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.setActiveLayer'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      command: COMMAND.openLayerSelector,
      hotkey: KEY_BINDING_ACTION.setActiveLayer,
    };
  }

  get openStyleSelector(): CanvasCommand {
    return {
      id: 'setActiveStyle',
      type: TOOL_TYPE.toggle,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.setActiveStyle'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      command: COMMAND.openStyleSelector,
      hotkey: KEY_BINDING_ACTION.setActiveStyle,
    };
  }

  get polygonWorkspace(): CanvasCommand {
    return {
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
      svgIcon: this.assetPath('polygonWorkspace.svg'),
      enabled: true,
      active: false,
    };
  }

  get pointGroup(): CanvasCommand {
    return {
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
        takeoffId: null,
      },
      svgIcon: this.assetPath('pointGroup.svg'),
      enabled: true,
      active: false,
      hotkey: KEY_BINDING_ACTION.count,
    };
  }

  get linkedPointGroup(): CanvasCommand {
    return {
      id: 'canvasToolLinkedManualCount',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: 'Linked Count',
      tool: {
        name: CANVAS_OBJECT_GROUP_TYPE.pointGroup,
        isAddition: false,
        groupId: '',
        takeoffId: ObjectUtils.generateGuid(),
      },
      svgIcon: this.assetPath('pointGroup.svg'),
      enabled: true,
      active: false,
    };
  }

  get searchResults(): CanvasCommand {
    return {
      id: 'canvasToolSearchResults',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: false,
      name: this.translocoService.translate('takeoff.footer.searchResults'),
      tool: {
        name: CANVAS_OBJECT_GROUP_TYPE.searchResults,
        isAddition: false,
        groupId: '',
      },
    };
  }

  get connectedLine(): CanvasCommand {
    return {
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
        takeoffId: null,
        hoverCursor: 'default',
      },
      svgIcon: this.assetPath('length.svg'),
      enabled: true,
      active: false,
      hotkey: KEY_BINDING_ACTION.length,
    };
  }

  get linkedConnectedLine(): CanvasCommand {
    return {
      id: 'canvasToolLinkedLength',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: 'Linked Length',
      tool: {
        name: CANVAS_OBJECT_GROUP_TYPE.connectedLine,
        isAddition: false,
        groupId: '',
        hoverCursor: 'default',
        takeoffId: ObjectUtils.generateGuid(),
      },
      svgIcon: this.assetPath('length.svg'),
      enabled: true,
      active: false,
    };
  }

  get autoCount(): CanvasCommand {
    return {
      id: 'canvasToolAutoCount',
      type: TOOL_TYPE.simple,
      command: COMMAND.toggleAutoCountResults,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.autoCount'),
      svgIcon: this.assetPath('autoCount.svg'),
      enabled: true,
      active: false,
    };
  }

  get polar(): CanvasCommand {
    return {
      id: 'canvasToolPolar',
      type: TOOL_TYPE.toggle,
      command: COMMAND.togglePolar,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.activatePolarMode'),
      onName: this.translocoService.translate('takeoff.footer.deactivatePolarMode'),
      svgIcon: this.assetPath('polar.svg'),
      enabled: true,
      active: false,
      state: false,
    };
  }

  get crosshair(): CanvasCommand {
    return {
      id: 'canvasToolCrosshair',
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleCrosshair,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.activateCrosshair'),
      onName: this.translocoService.translate('takeoff.footer.deactivateCrosshair'),
      svgIcon: this.assetPath('crosshairs.svg'),
      enabled: true,
      active: false,
      state: false,
      tool: { name: MODES.crosshair },
      hotkey: KEY_BINDING_ACTION.crosshairs,
    };
  }

  get legend(): CanvasCommand {
    return {
      id: 'canvasToolLegend',
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleLegend,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('canvas.legend.show'),
      onName: this.translocoService.translate('canvas.legend.hide'),
      svgIcon: this.assetPath('legend.svg'),
      enabled: true,
      active: false,
      state: false,
    };
  }

  get toggleAnnotations(): CanvasCommand {
    return {
      id: 'canvasToolToggleAnnotations',
      type: TOOL_TYPE.toggle,
      command: COMMAND.toggleAnnotations,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.hideAnnotations'),
      onName: this.translocoService.translate('takeoff.footer.showAnnotations'),
      cssIcon: 'ticons ticons-eye_visibility_off',
      offCssIcon: 'ticons ticons-eye_visibility',
      enabled: true,
      active: false,
      state: false,
    };
  }

  get pointText(): CanvasCommand {
    return {
      id: 'canvasToolPointText',
      type: TOOL_TYPE.toggle,
      command: COMMAND.togglePointText,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('canvas.showPointText'),
      onName: this.translocoService.translate('canvas.hidePointText'),
      svgIcon: this.assetPath('pointText.svg'),
      enabled: true,
      active: false,
      state: false,
    };
  }

  get autoCountSearchTool() {
    return {
      id: 'canvasToolAutoCount',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      invisible: true,
      name: this.translocoService.translate('takeoff.footer.autoCountSearch'),
      tool: {
        name: TOOLS.autoCount,
        isAddition: false,
        groupId: '',
        hoverCursor: 'default',
        secondarySearchArea: null,
      },
      svgIcon: this.assetPath('autoCount.svg'),
      enabled: true,
      active: false,
      hotkey: KEY_BINDING_ACTION.search,
    };
  }

  get drawingCompare(): CanvasCommand {
    return {
      id: 'canvasDrawingCompare',
      type: TOOL_TYPE.drawing,
      command: COMMAND.drawingCompare,
      category: TOOL_CATEGORY.drawing,
      executeImmediately: true,
      name: this.translocoService.translate('canvas.drawingCompare'),
      svgIcon: this.assetPath('drawing_compare.svg'),
      enabled: true,
      active: false,
    };
  }

  get renameCurrentDrawing(): CanvasCommand {
    return {
      id: 'canvasRenameCurrentDrawing',
      type: TOOL_TYPE.drawing,
      command: COMMAND.renameCurrentDrawing,
      category: TOOL_CATEGORY.drawing,
      executeImmediately: true,
      name: this.translocoService.translate('canvas.renameDrawing'),
      svgIcon: this.assetPath('rename-drawing.svg'),
      enabled: true,
      active: false,
      state: false,
    };
  }

  get downloadActiveDrawing(): CanvasCommand {
    return {
      id: 'canvasDownloadActiveDrawing',
      type: TOOL_TYPE.drawing,
      command: COMMAND.downloadActiveDrawing,
      category: TOOL_CATEGORY.drawing,
      executeImmediately: true,
      name: this.translocoService.translate('canvas.downloadActiveDrawing'),
      cssIcon: 'ticons ticons-file_download',
      enabled: true,
      active: false,
      state: false,
    };
  }

  get measurementSummary(): CanvasCommand {
    return {
      id: 'canvasMeasurementSummary',
      type: TOOL_TYPE.drawing,
      command: COMMAND.measurementSummary,
      category: TOOL_CATEGORY.drawing,
      name: this.translocoService.translate('canvas.measurementSummary'),
      svgIcon: this.assetPath('measurement-summary.svg'),
      enabled: true,
      active: false,
      state: false,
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

  get cancelRun(): CanvasCommand {
    return {
      id: 'cancelRun',
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.modes,
      command: COMMAND.cancelRun,
      executeImmediately: true,
      name: this.translocoService.translate('canvas.cancelRun'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.cancelRun,
    };
  }
  get copy(): CanvasCommand {
    return {
      id: 'copy',
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.modes,
      command: COMMAND.copy,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.copy'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.copy,
    };
  }

  get paste(): CanvasCommand {
    return {
      id: 'paste',
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.modes,
      command: COMMAND.paste,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.paste'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.paste,
    };
  }

  get undo(): CanvasCommand {
    return {
      id: 'undo',
      type: TOOL_TYPE.simple,
      category: TOOL_CATEGORY.modes,
      command: COMMAND.undo,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.undo'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.undo,
    };
  }

  get togglePolarOverride(): CanvasCommand {
    return {
      id: 'togglePolarOverride',
      type: TOOL_TYPE.toggle,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.activatePolarMode'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      command: COMMAND.togglePolarOverride,
      hotkey: KEY_BINDING_ACTION.polar,
    };
  }

  get disconnect(): CanvasCommand {
    return {
      id: 'disconnect',
      type: TOOL_TYPE.toggle,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.disconnect'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      command: COMMAND.toggleDisconnect,
      hotkey: KEY_BINDING_ACTION.disconnect,
    };
  }

  get uncount(): CanvasCommand {
    return {
      id: 'uncount',
      type: TOOL_TYPE.toggle,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.uncount'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      command: COMMAND.toggleUncounted,
      hotkey: KEY_BINDING_ACTION.uncount,
    };
  }

  get addToRun(): CanvasCommand {
    return {
      id: 'addToRun',
      type: TOOL_TYPE.custom,
      category: TOOL_CATEGORY.modes,
      command: COMMAND.addToRun,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.addToRun'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.addToRun,
    };
  }

  get nextDrawing(): CanvasCommand {
    return {
      id: 'nextDrawing',
      type: TOOL_TYPE.drawing,
      category: TOOL_CATEGORY.drawing,
      command: COMMAND.nextDrawing,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.nextDrawing'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.nextDrawing,
      callback: this.selectNextDrawing,
    };
  }

  private readonly selectNextDrawing = () => {
    this.stateService.selectNextDrawing();
  };

  get previousDrawing(): CanvasCommand {
    return {
      id: 'previousDrawing',
      type: TOOL_TYPE.drawing,
      category: TOOL_CATEGORY.drawing,
      command: COMMAND.previousDrawing,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.previousDrawing'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.previousDrawing,
      callback: this.selectPreviousDrawing,
    };
  }

  private readonly selectPreviousDrawing = () => {
    this.stateService.selectPreviousDrawing();
  };

  get previouslySelectedDrawing(): CanvasCommand {
    return {
      id: 'previouslySelectedDrawing',
      type: TOOL_TYPE.drawing,
      category: TOOL_CATEGORY.modes,
      command: COMMAND.previouslySelectedDrawing,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.previouslySelectedDrawing'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.previouslySelectedDrawing,
      callback: this.selectPreviouslySelectedDrawing,
    };
  }

  private readonly selectPreviouslySelectedDrawing = () => {
    this.stateService.selectPreviouslySelectedDrawing();
  };

  get nextSelectedDrawing(): CanvasCommand {
    return {
      id: 'nextSelectedDrawing',
      type: TOOL_TYPE.drawing,
      category: TOOL_CATEGORY.modes,
      command: COMMAND.nextSelectedDrawing,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.nextSelectedDrawing'),
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      hotkey: KEY_BINDING_ACTION.nextSelectedDrawing,
      callback: this.selectNextSelectedDrawing,
    };
  }

  private readonly selectNextSelectedDrawing = () => {
    this.stateService.selectNextSelectedDrawing();
  };

  get toggleAddersAndElevations(): CanvasCommand {
    return {
      id: 'toggleAddersAndElevations',
      type: TOOL_TYPE.toggle,
      category: TOOL_CATEGORY.modes,
      executeImmediately: true,
      name: 'toggleAddersAndElevations',
      enabled: true,
      active: false,
      state: false,
      invisible: true,
      command: COMMAND.toggleAddersAndElevations,
      hotkey: KEY_BINDING_ACTION.toggleAddersAndElevations,
    };
  }

  get renderPDFOnCanvas(): CanvasCommand {
    return {
        id: 'renderPDFOnCanvas',
        type: TOOL_TYPE.toggle,
        command: COMMAND.renderPDFOnCanvas,
        category: TOOL_CATEGORY.debug,
        executeImmediately: true,
        name: 'Render PDF On Canvas',
        cssIcon:'ticons ticons-transfer_files',
        enabled: true,
        active: false,
    };
  }

  /** @return a combined tool that makes use of `CanvasCommand.commandsCombo` and `CanvasCommand.hotkeysCombo` */
  combineTools(tools: [CanvasCommand, CanvasCommand, ...CanvasCommand[]]): CanvasCommand {
    return {
      id: `combo_${tools.map((tool) => tool.id).join('_')}`,
      type: tools[0].type,
      category: tools[0].category,
      executeImmediately: tools[0].executeImmediately,
      name: tools.map((tool) => tool.name).join(' + '),
      enabled: tools[0].enabled,
      active: tools[0].active,
      state: tools[0].state,
      invisible: tools[0].invisible,
      commandsCombo: tools.map((tool) => tool.command),
      hotkeysCombo: tools.map((tool) => tool.hotkey),
    };
  }
  
  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }
}
