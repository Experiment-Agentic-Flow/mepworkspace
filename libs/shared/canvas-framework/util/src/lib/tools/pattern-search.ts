import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import { FABRIC_MOUSE_EVENT_BUTTONS, TOOLS } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackInvoker, { CancelRunCallBackData } from '../core/callback-invoker';
import { CanvasBackgroundManager } from '../core/canvas-background.manager';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { PatternUtils } from '../core/utilities.pattern';
import WorkspaceUtil from '../core/utilities.workspace';
import { AnnotationTool } from './tool.annotation';
const { GROUP_TYPE } = AnnotationsConstants;

export default class PatternSearchTool extends AnnotationTool {
  private mouseState: 'down' | 'up';
  private rectangle: fabric.Rect;
  private mouseStartCoord: { x: number; y: number };

  constructor(
    private patternUtilities: PatternUtils,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil
  ) {
    super();
  }

  isActive(): boolean {
    return super.isActive() && TOOLS.autoCount === ActiveTool.tool.name;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: GROUP_TYPE.searchBox,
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
    this.rectangle = ObjectFactory.buildRectangle(this.options, this.mouseStartCoord.y, this.mouseStartCoord.x, 0, 0);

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
    Calculate.setRectangleDimensions(this.rectangle, Math.abs(width), Math.abs(height));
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
      if (ActiveTool.tool.secondarySearchArea) {
        const objects = ActiveCanvas.canvas.getObjects();
        const secondarySearchAreaRect = objects.find(
          (obj: any) => obj.groupType === AnnotationsConstants.GROUP_TYPE.secondarySearchAreaRectangle
        ) as fabric.Rect;
        const searchableAreaACoords = secondarySearchAreaRect.aCoords;
        const searchableAreaPoints = this.getACoordsPoints(searchableAreaACoords);

        const aCoords = this.rectangle.aCoords;
        const rectanglePoints = this.getACoordsPoints(aCoords);

        const isInside = rectanglePoints.every((point: { x: number; y: number }): boolean => {
          return Calculate.isPointInPolygon(point, searchableAreaPoints);
        });
        if (!isInside) {
          this.toastService.warning(this.translocoService.translate('autoCount.toast.secondarySearchAreaOutside'));
          this.canvas.clear();
          return;
        }
      }

      let points = [] as { x: number; y: number }[];
      const workspace = this.workspaceUtil.getWorkspaceForAnnotation(this.rectangle);

      if (workspace) {
        points = this.patternUtilities.buildSubRegionPoints(workspace);
        points = points.map((point) => Calculate.getPatternCoordsFromCanvasCoords(point.x, point.y));
      }

      CallbackInvoker.invokePatternSearchArea({
        patternWidth,
        patternHeight,
        patternX,
        patternY,
        points,
        secondarySearchArea: ActiveTool.tool.secondarySearchArea,
      });

      this.resetToolState();
    }

    this.canvas.clear();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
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

  private getACoordsPoints(aCoords) {
    return [
      { x: aCoords.tl.x, y: aCoords.tl.y },
      { x: aCoords.bl.x, y: aCoords.bl.y },
      { x: aCoords.br.x, y: aCoords.br.y },
      { x: aCoords.tr.x, y: aCoords.tr.y },
    ];
  }

  private calculatePatternArea(object: fabric.Rect) {
    const { x, y } = Calculate.getPatternCoordsFromCanvasCoords(object.left, object.top);
    const vectorRasterDpiRatio = Config.PNG_IMAGE_DPI / CanvasBackgroundManager.getDpi();

    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    const is90DegreesRotation = Calculate.is90DegreesRotation(img.angle);
    // transpose width and height for 90 degrees rotation
    const width = is90DegreesRotation ? object.height : object.width;
    const height = is90DegreesRotation ? object.width : object.height;

    const patternWidth = width * vectorRasterDpiRatio;
    const patternHeight = height * vectorRasterDpiRatio;

    return { patternWidth, patternHeight, patternX: x, patternY: y };
  }
}
