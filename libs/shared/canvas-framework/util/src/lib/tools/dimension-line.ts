import { ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import Connection, { ObjectConnection } from '../core/connection';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import { PolarUtils } from '../core/utilities.polar';
import WorkspaceUtil from '../core/utilities.workspace';
import { AnnotationTool } from './tool.annotation';

/** DimensionLine Tool
 *  Tool that measures between 2 points
 *
 *  canvas.manager.js init calls bindToolDimensionLine
 *  set ActiveTool.name = 'dimensionLine' to activate
 *  it will use canvas scale for the measurement unless first point is placed inside a workspace with a different scale
 */
export default class DimensionLineTool extends AnnotationTool {
  private runStarted = false;
  private line = null;
  private endVertex = null;
  private startVertex = null;
  private readonly objectsToSave = [];

  constructor(
    private connection: Connection,
    private dataSerializer: DataSerializer,
    private decoration: Decoration,
    private workspaceUtil: WorkspaceUtil
  ) {
    super();
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    if (this.runStarted) {
      this.dataSerializer.saveObjects(this.objectsToSave, {
        isNew: true,
        unCount: false,
        notify: false,
        context: null,
      });

      this.resetToolState();
      this.canvas.requestRenderAll();
      return;
    }

    this.runStarted = true;

    const pointer = this.canvas.getPointer(event.e);
    this.options.groupId = ObjectUtils.generateGuid();

    this.line = ObjectFactory.buildLine(this.options, [pointer.x, pointer.y, pointer.x, pointer.y]);
    const lengthText = Decoration.drawLengthText('');
    this.decoration.attach(this.line, lengthText, true);
    this.canvas.add(this.line);

    this.options.lineEnding = 'doubleLine';
    this.options.ordinal = 0;
    this.startVertex = ObjectFactory.buildAmorphousVertex(this.options, this.line.x2, this.line.y2);
    this.canvas.add(this.startVertex);

    this.options.ordinal = 2;
    this.endVertex = ObjectFactory.buildAmorphousVertex(this.options, this.line.x1, this.line.y1);
    this.canvas.add(this.endVertex);

    const connectionStart: ObjectConnection[] = [{ attach: 'start', line: this.line, mirrorObj: this.endVertex }];
    const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: this.line, mirrorObj: this.startVertex }];

    this.connection.connect(this.startVertex, connectionStart);
    this.connection.connect(this.endVertex, connectionEnd);

    this.objectsToSave.push(this.startVertex);
    this.objectsToSave.push(this.line);
    this.objectsToSave.push(this.endVertex);

    const detailScale = this.workspaceUtil.getDetailScale(this.startVertex);
    [this.options, this.line, this.startVertex, this.endVertex, ...this.objectsToSave].forEach((o) => {
      o.detailScaleMultiplier = detailScale.detailScaleMultiplier;
      o.workspaceId = detailScale.workspaceId;
    });
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    const pCoords = PolarUtils.getPointerOrPolarCoords(event.e, this.line.x1, this.line.y1);

    this.line.set({
      x2: pCoords.x,
      y2: pCoords.y,
      scaleX: 1,
      scaleY: 1,
    });

    this.endVertex.set({
      left: pCoords.x,
      top: pCoords.y,
      scaleX: 1,
      scaleY: 1,
    });

    const rawLength = Calculate.getLineLength(this.line.x1, this.line.y1, pCoords.x, pCoords.y);
    let calcLength = 0;
    if (this.options.detailScaleMultiplier) {
      calcLength = rawLength * this.options.detailScaleMultiplier;
    } else {
      calcLength = rawLength * Config.SCALEMULTIPLIER;
    }

    calcLength = Math.round(calcLength * 1e2) / 1e2;
    this.line.rawLength = rawLength;
    this.line.length = calcLength;

    if (this.line.decorations) {
      this.line.updateDecorations(true);
      this.line.showDecorations(true);
    }

    const angle = Calculate.lineAngle(this.line.x1, this.line.y1, this.line.x2, this.line.y2);
    this.startVertex.angle = angle;
    this.endVertex.angle = angle;
    this.line.setCoords();
    this.endVertex.setCoords();
    this.canvas.requestRenderAll();
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({});
    }
  }

  cancelRun(args: { isExternal?: boolean }) {
    ActiveRun.inProgress = false;

    this.objectsToSave.forEach((obj) => {
      if (obj.decorations) {
        obj.removeDecorations();
      }
      this.canvas.remove(obj);
    });

    this.resetToolState();
    this.canvas.requestRenderAll();

    CallbackHandler.invoke({
      name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
      type: 'notify',
      data: { isExternal: args.isExternal },
    });
  }

  protected resetToolState() {
    this.runStarted = false;
    this.objectsToSave.length = 0;
    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: 'dimensionLine',
      ordinal: 1,
      lineEnding: '',
      detailScaleMultiplier: null,
      workspaceId: '',
    };
  }

  isActive(): boolean {
    return ActiveTool.tool?.name === 'dimensionLine' && ActiveMode.mode?.name !== MODES.pan;
  }
}
