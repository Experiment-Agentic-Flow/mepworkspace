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
import WorkspaceUtil from '../core/utilities.workspace';
import { AnnotationTool } from './tool.annotation';
const { GROUP_TYPE } = AnnotationsConstants;

export default class PatternSearchTool extends AnnotationTool {
  private mouseState: 'down' | 'up';
  private rectangle: fabric.Rect;
  private mouseStartCoord: { x: number; y: number };

  constructor(
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private utilities: Utilities,
    private workspaceUtil: WorkspaceUtil
  ) {
    super();
  }

  isActive(): boolean {
    return TOOLS.autoCount === ActiveTool.tool.name;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: GROUP_TYPE.searchBox,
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
    this.mouseState = 'up';
    this.rectangle.angle = 90;
    const { patternHeight, patternWidth, patternX, patternY } = this.calculatePatternArea(this.rectangle);
   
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
console.log(secondarySearchArea)
        const searchAreaMinX = secondarySearchArea.centerX - secondarySearchArea.width / 2;
        const searchAreaMaxX = secondarySearchArea.centerX + secondarySearchArea.width / 2;
        const searchAreaMinY = secondarySearchArea.centerY - secondarySearchArea.height / 2;
        const searchAreaMaxY = secondarySearchArea.centerY + secondarySearchArea.height / 2;
        const rotation = secondarySearchArea.rotation;
        const workspaces = this.workspaceUtil.getWorkspaces();
        this.workspaceUtil.isPointInPolygon({x:this.rectangle.left, y: this.rectangle.top}, workspaces)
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

      let points = [] as { x: number; y: number }[];
      const workspace = this.workspaceUtil.getWorkspaceForAnnotation(this.rectangle);

      if (workspace) {
        points = this.utilities.buildSubRegionPoints(workspace);
        points = points.map((point) => Calculate.getPatternCoordsFromCanvasCoords(point.x, point.y));
      }

      CallbackHandler.invokePatternSearchArea({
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

  private isValidCoordinate(coordinate: number): boolean {
    return !isNaN(coordinate) && coordinate !== 0;
  }

  private calculatePatternArea(object: fabric.Rect) {
    const { x, y } = Calculate.getPatternCoordsFromCanvasCoords(object.left, object.top);
    const vectorRasterDpiRatio = Config.PNG_IMAGE_DPI / Config.DRAWING_DPI;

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
