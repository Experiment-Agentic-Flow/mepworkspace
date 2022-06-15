import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { fabric } from 'fabric';
import ActiveCanvas from '../+state/active-canvas';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import { FABRIC_MOUSE_EVENT_BUTTONS, TOOLS } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { AnnotationTool } from './tool.annotation';

export default class PatternSearchTool extends AnnotationTool {
  private mouseState: 'down' | 'up';
  private rectangle: fabric.Rect;
  private mouseStartCoord: { x: number; y: number };

  constructor(
    private utilities: Utilities,
    private toastService: ToastService,
    private translocoService: TranslocoService
  ) {
    super();
  }

  isActive(): boolean {
    return TOOLS.autoCount === ActiveTool.tool.name;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.searchBox,
      detailScaleMultiplier: null,
      workspaceId: '',
      baseStrokeDashArray: [4, 4],
      strokeWidth: 2,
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

    if (ActiveTool.tool.secondarySearchArea) {
      this.rectangle.strokeWidth = 0.5;
    }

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

    let objectFound = false;
    let object = {} as any;
    const clickPoint = new fabric.Point(event.e.offsetX, event.e.offsetY);
    object.clickPoint = clickPoint;

    this.mouseState = 'up';
    this.canvas.forEachObject(function (obj) {
      if (!objectFound && obj.containsPoint(clickPoint)) {
        objectFound = true;
        object = obj;
        object.clickPoint = clickPoint;
      } else {
        object.clickPoint = clickPoint;
      }
    });

    if (object.type === 'rectangleWorkspace') {
      object.width = object.width * object.scaleX;
      object.height = object.height * object.scaleY;
      Calculate.setRectangleDimensions(object, Math.abs(object.width), Math.abs(object.height));
    }

    const { patternHeight, patternWidth, patternX, patternY } = this.calculatePatternArea(object);

    if (
      this.isValidCoordinate(patternWidth) &&
      this.isValidCoordinate(patternHeight) &&
      this.isValidCoordinate(patternX) &&
      this.isValidCoordinate(patternY)
    ) {
      if (ActiveTool.tool.secondarySearchArea) {
        const patternMinX = patternX - patternWidth / 2;
        const patternMaxX = patternX + patternWidth / 2;
        const patternMinY = patternY - patternHeight / 2;
        const patternMaxY = patternY + patternHeight / 2;

        const secondarySearchArea = ActiveTool.tool.secondarySearchArea;

        const searchAreaMinX = secondarySearchArea.centerX - secondarySearchArea.width / 2;
        const searchAreaMaxX = secondarySearchArea.centerX + secondarySearchArea.width / 2;
        const searchAreaMinY = secondarySearchArea.centerY - secondarySearchArea.height / 2;
        const searchAreaMaxY = secondarySearchArea.centerY + secondarySearchArea.height / 2;

        if (
          !this.isInside(patternMinX, searchAreaMinX, searchAreaMaxX) ||
          !this.isInside(patternMaxX, searchAreaMinX, searchAreaMaxX) ||
          !this.isInside(patternMinY, searchAreaMinY, searchAreaMaxY) ||
          !this.isInside(patternMaxY, searchAreaMinY, searchAreaMaxY)
        ) {
          this.toastService.warning(this.translocoService.translate('autoCount.toast.secondarySearchAreaOutside'));
          this.canvas.clear();
          return;
        }
      }

      CallbackHandler.invokePatternSearchArea({
        patternWidth,
        patternHeight,
        patternX,
        patternY,
        secondarySearchArea: ActiveTool.tool.secondarySearchArea,
      });

      this.resetToolState();
    }

    this.canvas.clear();
  }

  private isValidCoordinate(coordinate: number): boolean {
    return !isNaN(coordinate) && coordinate !== 0;
  }

  private calculatePatternArea(object: fabric.Rect) {
    const { x, y } = Calculate.getPatternCoordsFromCanvasCoords(object.left, object.top);
    const vectorRasterDpiRatio = Config.RASTER_IMAGE_DPI / Config.DRAWING_DPI;

    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    const is90DegreesRotation = Calculate.is90DegreesRotation(img.angle);
    // transpose width and height for 90 degrees rotation
    const width = is90DegreesRotation ? object.height : object.width;
    const height = is90DegreesRotation ? object.width : object.height;

    const patternWidth = width * vectorRasterDpiRatio;
    const patternHeight = height * vectorRasterDpiRatio;

    return { patternWidth, patternHeight, patternX: x, patternY: y };
  }

  private isInside(value: number, min: number, max: number) {
    return min <= value && value <= max;
  }
}
