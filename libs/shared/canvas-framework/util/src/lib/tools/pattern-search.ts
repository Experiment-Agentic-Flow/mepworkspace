import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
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

  constructor(private utilities: Utilities) {
    super();
  }

  isActive(): boolean {
    return TOOLS.autoCount === ActiveTool.tool.name;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: 'searchBox',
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
    const img = ActiveCanvas.backgroundCanvas.backgroundImage as fabric.Image;
    const { widthDpiRatio, heightDpiRatio, x, y } = ObjectUtils.calculateAreaWithDpiRatio(
      object.left,
      object.top,
      object.width,
      object.height,
      img
    );

    // const RASTER_IMAGE_DPI = 150; // assuming PNG image used for pattern search uses this DPI
    // const vectorRasterDpiRatio = RASTER_IMAGE_DPI / Config.DRAWING_DPI;

    // let unsetX = object.left - img.left;
    // if (img.originX === 'center') {
    //   unsetX += img.width / 2;
    // }
    // const patternX = unsetX * vectorRasterDpiRatio;

    // let unsetY = object.top - img.top;
    // if (img.originY === 'center') {
    //   unsetY += img.height / 2;
    // }
    // // flip Y coord because for pattern search the origin of an image is bottom left (Y axis is inverted)
    // const patternY = (img.height - unsetY) * vectorRasterDpiRatio;

    // const patternWidth = object.width * vectorRasterDpiRatio;
    // const patternHeight = object.height * vectorRasterDpiRatio;

    return { patternWidth: widthDpiRatio, patternHeight: heightDpiRatio, patternX: x, patternY: y };
  }
}
