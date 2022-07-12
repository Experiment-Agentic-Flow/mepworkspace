import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { IEvent } from 'fabric/fabric-impl';
import ActiveCanvas from '../+state/active-canvas';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import WorkspaceUtil from '../core/utilities.workspace';
import { AnnotationTool } from './tool.annotation';

/** Circle Tool
 *  Draws a simple circle with no connecting lines, circle area and Perimeter are calculated and displayed
 *
 *  canvas.manager.js init calls bindToolCircle
 *  set self.tool.name = 'circle' to activate
 *
 * Note: circle is saved in events.object.js onNewObjectAdded  (confusing I know) TODO: make less confusing
 *
 * Callbacks:
 *          self.CALLBACK.calibrationCompleteCallBack
 *          self.CALLBACK.presentCalibratedScaleCallBack
 */
export default class CircleTool extends AnnotationTool {
  private mouseState: 'up' | 'down';
  private circle;
  private mouseStartCoord: { x: number; y: number };
  private checkedDetailScale = false;
  private runStarted = false;

  constructor(private utilities: Utilities, private workspaceUtil: WorkspaceUtil) {
    super();
  }

  isActive(): boolean {
    return ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.circle && ActiveMode.mode.name !== MODES.pan;
  }

  onMouseDown(event): void {
    if (!this.runStarted) {
      this.mouseState = 'down';

      this.mouseStartCoord = this.canvas.getPointer(event.e);
      this.options.groupId = ObjectUtils.generateGuid();

      this.circle = ObjectFactory.buildCircle(this.options, this.mouseStartCoord.x, this.mouseStartCoord.y);

      this.utilities.setObjectSpecialStyle(this.circle);
      this.circle.setCoords();
      this.canvas.add(this.circle);

      if (!this.checkedDetailScale) {
        const detailScale = this.workspaceUtil.getDetailScale(this.circle);
        this.circle.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        this.circle.workspaceId = detailScale.workspaceId;
        this.options.detailScaleMultiplier = detailScale.detailScaleMultiplier;
        this.options.workspaceId = detailScale.workspaceId;
        this.checkedDetailScale = true;
      }
    }
    this.runStarted = true;
  }

  onMouseMove(event): void {
    if (this.mouseState === 'down') {
      const coords = this.canvas.getPointer(event.e);
      const radius = Math.abs(this.mouseStartCoord.x - coords.x);
      Calculate.setCircleDimensions(this.circle, radius);

      Utilities.displayAreaAndPerimeter(this.circle);
      this.utilities.setObjectSpecialStyle(this.circle);
      this.circle.setCoords();
      this.canvas.requestRenderAll();
    }
  }

  onMouseUp(event): void {
    if (this.runStarted) {
      this.mouseState = 'up';

      const coords = this.canvas.getPointer(event.e);
      if (coords.x === this.mouseStartCoord.x && coords.y === this.mouseStartCoord.y) {
        this.canvas.remove(this.circle);
      } else {
        this.runStarted = true;
        this.circle.setCoords();
        this.canvas.fire(Constants.EVENTS.newObjectAdded, this.circle);
        this.canvas.remove(ActiveCanvas.circleAreaText);
        this.canvas.remove(ActiveCanvas.circleLengthText);
        Utilities.resetActiveTool();
        this.resetToolState();
      }
    }
  }

  protected resetToolState(): void {
    this.circle = null;
    this.options.groupId = '';
    this.options.detailScaleMultiplier = 0;
    this.options.workspaceId = '';
    this.checkedDetailScale = false;
    this.runStarted = false;
    
    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: 'circle',
      detailScaleMultiplier: 0,
      workspaceId: '',
      circleStyle: Constants.CIRCLE_STYLES.circle,
    };
  }
}
