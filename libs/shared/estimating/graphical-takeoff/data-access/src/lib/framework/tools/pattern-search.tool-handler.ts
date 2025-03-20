import { Injectable } from '@angular/core';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { PATTERN_IMAGE_DPI, PatternSearchArea } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasToolSource,
  MiscFabricGroupType,
  PatternSearchTool,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SymbolPointsApi } from '@hcworkspace/shared/estimating/symbol-points/api';
import { SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { FABRIC_MOUSE_EVENT_BUTTONS } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PatternUtils } from '../core/utilities.pattern';
import WorkspaceUtil from '../core/utilities.workspace';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class PatternSearchToolHandler extends CanvasToolHandler {
  private mouseState: 'down' | 'up';
  private rectangle: fabric.Rect;
  private mouseStartCoord: { x: number; y: number };

  constructor(
    private calculate: Calculate,
    private objectFactory: ObjectFactory,
    private patternUtilities: PatternUtils,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil,
    private autoCountApi: AutocountApi,
    private autoRenameApi: AutoRenameApi,
    private drawingsApi: DrawingsApi,
    private symbolPointsApi: SymbolPointsApi,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive(): boolean {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === patternSearchToolName;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: MiscFabricGroupType.patternSearchBox,
      detailScaleMultiplier: null,
      workspaceId: '',
      baseStrokeDashArray: [4, 4],
      strokeWidth: 0.5,
    };
  }

  onMouseDown(event) {
    if (event.button === FABRIC_MOUSE_EVENT_BUTTONS.middle) {
      return;
    }

    this.canvas.remove(this.rectangle);
    this.mouseStartCoord = this.canvas.getPointer(event.e);
    this.mouseState = 'down';
    this.options.groupId = ObjectUtils.generateGuid();
    this.rectangle = this.objectFactory.buildRectangle(
      this.options,
      this.mouseStartCoord.y,
      this.mouseStartCoord.x,
      0,
      0
    );

    this.utilities.setObjectSpecialStyle(this.rectangle);
    this.rectangle.setCoords();
    this.canvas.add(this.rectangle);
  }

  onMouseMove(event) {
    if (this.mouseState !== 'down') {
      return;
    }

    // Resize object as mouse moves
    const coords = this.canvas.getPointer(event.e);

    let width = coords.x - this.mouseStartCoord.x;
    let height = coords.y - this.mouseStartCoord.y;

    let centerX, centerY;
    if (event.e.altKey) {
      centerX = this.mouseStartCoord.x;
      centerY = this.mouseStartCoord.y;
      width *= 2;
      height *= 2;
    } else {
      centerX = this.mouseStartCoord.x + 0.5 * width;
      centerY = this.mouseStartCoord.y + 0.5 * height;
    }
    this.calculate.setRectangleDimensions(this.rectangle, Math.abs(width), Math.abs(height));
    this.rectangle.set('left', centerX).set('top', centerY);
    this.rectangle.setCoords();
    this.canvas.requestRenderAll();
  }

  onMouseUp(event) {
    if (event.button === FABRIC_MOUSE_EVENT_BUTTONS.middle) {
      return;
    }

    this.utilities.clearSelection();
    this.mouseState = 'up';

    const { patternHeight, patternWidth, patternX, patternY } = this.calculatePatternArea(this.rectangle);

    if (
      this.isValidCoordinate(patternWidth) &&
      this.isValidCoordinate(patternHeight) &&
      this.isValidCoordinate(patternX) &&
      this.isValidCoordinate(patternY)
    ) {
      let points = [] as { x: number; y: number }[];
      const workspace = this.workspaceUtil.getWorkspaceForAnnotation(this.rectangle);

      if (workspace) {
        points = this.patternUtilities.buildSubRegionPoints(workspace);
        points = points.map((point) => this.calculate.getPatternCoordsFromCanvasCoords(point.x, point.y));
      }

      const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as PatternSearchTool;

      const patternSearchArea: PatternSearchArea = {
        patternWidth,
        patternHeight,
        patternX,
        patternY,
        points,
        secondarySearchArea: 'secondarySearchArea' in tool ? tool.secondarySearchArea : undefined,
        source: tool.source,
      };

      switch (tool.source) {
        case CanvasToolSource.autoCountSearch: {
          if (patternSearchArea.secondarySearchArea) {
            this.autoCountApi.defineSecondarySearch(patternSearchArea);
          } else {
            this.autoCountApi.definePrimarySearch(patternSearchArea);
          }
          break;
        }
        case CanvasToolSource.autoRenameDrawing: {
          this.autoRenameApi.snapshotTaken(patternSearchArea);
          break;
        }
        case CanvasToolSource.customSymbolPoint: {
          this.setSymbolPointContextToDefining(patternSearchArea);
          break;
        }
        case CanvasToolSource.aiSymbolRequest: {
          this.autoCountApi.defineAISymbolRequest(patternSearchArea);
          break;
        }
      }

      this.resetToolState();
    }

    this.canvas.clear();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  private isValidCoordinate(coordinate: number): boolean {
    return !isNaN(coordinate) && coordinate !== 0;
  }

  private calculatePatternArea(object: fabric.Rect) {
    const { x, y } = this.calculate.getPatternCoordsFromCanvasCoords(object.left, object.top);
    const vectorRasterDpiRatio = PATTERN_IMAGE_DPI / this.sharedGraphicalTakeoffFacade.dpi();

    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    const is90DegreesRotation = Calculate.is90DegreesRotation(img.angle);
    // transpose width and height for 90 degrees rotation
    const width = is90DegreesRotation ? object.height : object.width;
    const height = is90DegreesRotation ? object.width : object.height;

    const patternWidth = width * vectorRasterDpiRatio;
    const patternHeight = height * vectorRasterDpiRatio;

    return { patternWidth, patternHeight, patternX: x, patternY: y };
  }

  private setSymbolPointContextToDefining(patternSearchArea: PatternSearchArea) {
    const drawing = this.drawingsApi.selectedDrawing();
    if (!drawing.pngPath) {
      return;
    }

    const supportsPdf = drawing.pdfPath && !drawing.transformMatrix && !drawing.rotation;
    this.symbolPointsApi.activeContext.set({
      type: SymbolPointContextType.defining,
      area: patternSearchArea,
      sourcePngUrl: drawing.pngPath,
      sourcePdfUrl: supportsPdf ? drawing.pdfPath : undefined,
    });
  }
}
