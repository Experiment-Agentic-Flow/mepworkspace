import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import { AnnotationTool } from './tool.annotation';

/** Rectangle Tool
 *  Draws a simple rectangle with no connecting lines, rectangle area and Perimeter are calculated and displayed
 *
 *  canvas.manager.js init calls bindToolRectangle
 *  set self.tool.name = 'rectangle' to activate
 *
 * Note: rectangle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing
 *
 */
export default class RectangleTool extends AnnotationTool {
  private mouseState: 'up' | 'down';
  private rectangle;
  private mouseStartCoord: { x: number; y: number };
  private checkedDetailScale = false;
  private runStarted = false;

  constructor(private utilities: Utilities, private workspaceUtil: WorkspaceUtil) {
    super();
  }

  isActive(): boolean {
    return (
      ActiveTool.tool &&
      AnnotationsConstants.GROUP_TYPE.rectangle == ActiveTool.tool.name &&
      ActiveMode.mode.name !== MODES.pan
    );
  }

  onMouseDown(event): void {
    if (!this.runStarted) {
      this.mouseState = 'down';

      this.options.groupId = ObjectUtils.generateGuid();

      this.mouseStartCoord = this.canvas.getPointer(event.e);

      this.rectangle = ObjectFactory.buildRectangle(this.options, this.mouseStartCoord.y, this.mouseStartCoord.x, 0, 0);

      this.utilities.setObjectSpecialStyle(this.rectangle);
      this.rectangle.setCoords();
      this.canvas.add(this.rectangle);

      if (!this.checkedDetailScale) {
        const detailScale = this.workspaceUtil.getDetailScale(this.rectangle);
        this.rectangle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        this.rectangle.workspaceId = detailScale.workspaceId;
        this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        this.options.workspaceId = detailScale.workspaceId;
        this.checkedDetailScale = true;
      }
    }
    this.runStarted = true;
  }

  onMouseUp(event): void {
    if (this.runStarted) {
      this.mouseState = 'up';
      const coords = this.canvas.getPointer(event.e);

      if (coords.x == this.mouseStartCoord.x && coords.y == this.mouseStartCoord.y) {
        this.canvas.remove(this.rectangle);
      } else {
        this.runStarted = true;
        this.rectangle.setCoords();
        this.canvas.fire(Constants.EVENTS.newObjectAdded, this.rectangle);
        this.canvas.remove(ActiveCanvas.rectangleAreaText);
        this.canvas.remove(ActiveCanvas.rectangleLengthText);
        Utilities.resetActiveTool();
        this.resetToolState();
      }
    }
  }

  onMouseMove(event): void {
    if (this.mouseState === 'down') {
      const coords = this.canvas.getPointer(event.e);

      let width = coords.x - this.mouseStartCoord.x;
      let height = coords.y - this.mouseStartCoord.y;
      let left, top;

      if (event.e.altKey) {
        left = this.mouseStartCoord.x;
        top = this.mouseStartCoord.y;
        width *= 2;
        height *= 2;
      } else {
        left = this.mouseStartCoord.x + 0.5 * width;
        top = this.mouseStartCoord.y + 0.5 * height;
      }
      this.rectangle.set({ left, top });
      this.rectangle.setCoords();

      Calculate.setRectangleDimensions(this.rectangle, Math.abs(width), Math.abs(height));
      Utilities.displayAreaAndPerimeter(this.rectangle);
      this.canvas.requestRenderAll();
    }
  }

  protected resetToolState(): void {
    this.rectangle = null;
    this.options.detailScaleMultiplier = 0;
    this.options.workspaceId = '';
    this.checkedDetailScale = false;
    this.runStarted = false;

    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: 'rectangle',
      detailScaleMultiplier: 0,
      workspaceId: '',
    };
  }
}
