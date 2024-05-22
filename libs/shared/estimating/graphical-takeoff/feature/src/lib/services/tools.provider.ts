import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { MODES, TOOLS } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  COMMAND,
  CanvasCommand,
  MiscFabricGroupType,
  TOOL_CATEGORY,
  TOOL_ID,
  TOOL_TYPE,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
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
      tool: { step: -0.25, scalePage: false, scaleFull: false },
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
      category: TOOL_CATEGORY.views,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.pan'),
      tool: { name: MODES.pan },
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
      category: TOOL_CATEGORY.views,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.select'),
      tool: { name: MODES.select },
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

  get rectangleAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolRectangle',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.rectangle'),
      tool: { name: AnnotationGroupType.rectangle },
      svgIcon: this.assetPath('rectangle.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get circleAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolCircle',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.circle'),
      tool: { name: AnnotationGroupType.circle },
      svgIcon: this.assetPath('circle.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get noteAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolNote',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.note'),
      tool: { name: AnnotationGroupType.note },
      svgIcon: this.assetPath('sticky-note.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get polygonAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolPolygon',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.polygon'),
      tool: { name: AnnotationGroupType.polygon },
      svgIcon: this.assetPath('polygon.svg'),
      enabled: true,
      active: false,
      hotkey: KEY_BINDING_ACTION.polygon,
    };
  }

  get areaTakeoffAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolArea',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.area'),
      tool: { name: AnnotationGroupType.areaTakeoff },
      svgIcon: this.assetPath('area.svg'),
      enabled: true,
      active: false,
      hotkey: null,
    };
  }

  get dimensionAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolDimensionLine',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.dimension'),
      tool: { name: AnnotationGroupType.dimension },
      svgIcon: this.assetPath('measure.svg'),
      enabled: true,
      active: false,
    };
  }

  get arrowAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolArrow',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.arrow'),
      tool: { name: AnnotationGroupType.arrow },
      svgIcon: this.assetPath('arrow.svg'),
      enabled: true,
      active: false,
    };
  }

  get lineHighlighterAnnotation(): CanvasCommand {
    return {
      id: 'canvasHighlighterLine',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.highlighter'),
      tool: { name: AnnotationGroupType.lineHighlighter },
      svgIcon: this.assetPath('highlighter-line.svg'),
      enabled: true,
      active: false,
    };
  }

  get linkedViewAnnotation(): CanvasCommand {
    return {
      id: 'canvasLinkedView',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.linkedView'),
      tool: {
        name: AnnotationGroupType.linkedView,
      },
      svgIcon: this.assetPath('link.svg'),
      enabled: true,
      active: false,
    };
  }

  get freehandHighlighterAnnotation(): CanvasCommand {
    return {
      id: 'canvasFreeHandHighlighter',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.freeHandHighlighter'),
      tool: { name: AnnotationGroupType.freehandHighlighter },
      svgIcon: this.assetPath('highlighter-freehand.svg'),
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
        name: MiscFabricGroupType.manualDrawingAlign,
        pointStyleSVG: this.assetPath('gps_fixed.svg'),
        drawingCompare: true,
      },
      svgIcon: '',
      enabled: true,
      active: false,
    };
  }

  get rectangularWorkspaceAnnotation(): CanvasCommand {
    return {
      id: 'canvasRectangleWorkspace',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.rectangleWorkspace'),
      tool: {
        name: AnnotationGroupType.rectangularWorkspace,
        style: {
          label: this.translocoService.translate('canvas.rectangleWorkspaceLabel'),
        },
      },
      svgIcon: this.assetPath('rectangular-workspace.svg'),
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

  get polygonWorkspaceAnnotation(): CanvasCommand {
    return {
      id: 'canvasPolygonWorkspace',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.polygonWorkspace'),
      tool: {
        name: AnnotationGroupType.polygonWorkspace,
        style: {
          label: this.translocoService.translate('canvas.polygonWorkspaceLabel'),
        },
      },
      svgIcon: this.assetPath('polygon-workspace.svg'),
      enabled: true,
      active: false,
    };
  }

  get manualCountTakeoffAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolManualCount',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.count'),
      tool: {
        name: AnnotationGroupType.manualCountTakeoff,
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

  get autoCountTakeoffAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolSearchResults',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: false,
      name: this.translocoService.translate('takeoff.footer.searchResults'),
      tool: {
        name: AnnotationGroupType.autoCountTakeoff,
        isAddition: false,
        groupId: '',
      },
    };
  }

  get lengthTakeoffAnnotation(): CanvasCommand {
    return {
      id: 'canvasToolLength',
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('takeoff.footer.length'),
      tool: {
        name: AnnotationGroupType.lengthTakeoff,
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

  get autoCountSearch(): CanvasCommand {
    const id = 'canvasToolAutoCountSearch';
    return {
      id: id,
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      invisible: true,
      name: this.translocoService.translate('takeoff.footer.autoCountSearch'),
      tool: {
        name: TOOLS.patternSearch,
        isAddition: false,
        groupId: '',
        hoverCursor: 'default',
        secondarySearchArea: null,
        source: id,
      },
      svgIcon: this.assetPath('autoCount.svg'),
      enabled: true,
      active: false,
      hotkey: KEY_BINDING_ACTION.search,
    };
  }

  get missedSymbols(): CanvasCommand {
    return {
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      tool: {
        name: MiscFabricGroupType.autocountMissedSymbol,
      },
    };
  }

  get customSymbolPoint(): CanvasCommand {
    const id = 'canvasToolCustomSymbolPoint';
    return {
      id: id,
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      invisible: true,
      tool: {
        name: TOOLS.patternSearch,
        isAddition: false,
        groupId: '',
        hoverCursor: 'default',
        secondarySearchArea: null,
        source: id,
      },
      enabled: true,
      active: false,
    };
  }

  get autoRenameDrawing(): CanvasCommand {
    const id = TOOL_ID.autoRenameDrawing;
    return {
      id: id,
      type: TOOL_TYPE.annotation,
      command: COMMAND.drawAnnotation,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      invisible: true,
      tool: {
        name: TOOLS.patternSearch,
        isAddition: false,
        groupId: '',
        hoverCursor: 'default',
        secondarySearchArea: null,
        source: id,
      },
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
      svgIcon: this.assetPath('show-annotations.svg'),
      offSvgIcon: this.assetPath('hide-annotations.svg'),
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

  get drawingCompare(): CanvasCommand {
    return {
      id: 'canvasDrawingCompare',
      type: TOOL_TYPE.custom,
      command: COMMAND.drawingCompare,
      category: TOOL_CATEGORY.drawing,
      executeImmediately: true,
      name: this.translocoService.translate('canvas.drawingCompare'),
      svgIcon: this.assetPath('drawing_compare.svg'),
      enabled: true,
      state: false,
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

  get manualRenameCurrentDrawing(): CanvasCommand {
    return {
      id: 'canvasManualRenameCurrentDrawing',
      type: TOOL_TYPE.drawing,
      command: COMMAND.manualRenameCurrentDrawing,
      category: TOOL_CATEGORY.drawing,
      executeImmediately: true,
      enabled: true,
      invisible: true,
      active: false,
      state: false,
      hotkey: KEY_BINDING_ACTION.renameDrawing,
    };
  }

  get addImage(): CanvasCommand {
    return {
      id: 'canvasAddImage',
      type: TOOL_TYPE.annotation,
      command: COMMAND.addImage,
      category: TOOL_CATEGORY.annotations,
      executeImmediately: true,
      name: this.translocoService.translate('canvas.addImage'),
      svgIcon: this.assetPath('add-image.svg'),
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
      svgIcon: this.assetPath('download-drawing.svg'),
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
