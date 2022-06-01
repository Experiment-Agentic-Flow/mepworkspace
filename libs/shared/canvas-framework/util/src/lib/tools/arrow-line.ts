import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import { IEvent } from 'fabric/fabric-impl';
import ActiveMode from '../+state/active-mode';
import ActiveTool from '../+state/active-tool';
import Constants, { MODES } from '../config/constants';
import Calculate from '../core/calculate';
import CallbackHandler from '../core/callback-handler';
import Connection, { ObjectConnection } from '../core/connection';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import { AnnotationTool } from './tool.annotation';

export default class ArrowLineTool extends AnnotationTool {
  private runStarted = false;
  private line: any;
  private triangle: any;
  private circle: any;
  private objectsToSave: any[] = [];

  constructor(private _connection: Connection, private _dataSerializer: DataSerializer) {
    super();
  }

  isActive(): boolean {
    return AnnotationsConstants.GROUP_TYPE.arrow === ActiveTool.tool.name && ActiveMode.mode.name !== MODES.pan;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.arrow,
    };
  }

  onMouseUp(ev: IEvent): void {
    if (this.runStarted) {
      this._dataSerializer.saveObjects(this.objectsToSave, {
        isNew: true,
        unCount: false,
        notify: false,
        context: null,
      });
      this.resetToolState();

      return;
    } else {
      this.runStarted = true;
      const pointer = this.canvas.getPointer(ev.e);
      this.options.groupId = ObjectUtils.generateGuid();

      this.line = ObjectFactory.buildLine(this.options, [pointer.x, pointer.y, pointer.x, pointer.y]);
      this.line.ordinal = 2;
      this.triangle = ObjectFactory.buildTriangle(this.options, -45, 20, 20);
      this.triangle.ordinal = 3;
      this.circle = ObjectFactory.buildCircle(this.options, this.line.x2, this.line.y2);
      this.circle.ordinal = 1;

      const connectionStart: ObjectConnection[] = [{ attach: 'start', line: this.line, mirrorObj: this.triangle }];
      const connectionEnd: ObjectConnection[] = [{ attach: 'end', line: this.line, mirrorObj: this.circle }];

      this._connection.connect(this.circle, connectionStart);

      this._connection.connect(this.triangle, connectionEnd);

      this.canvas.add(this.line);
      this.canvas.add(this.circle);
      this.canvas.add(this.triangle);

      this.objectsToSave.push(this.triangle);
      this.objectsToSave.push(this.circle);
      this.objectsToSave.push(this.line);
    }
  }

  onMouseMove(ev: IEvent): void {
    if (!this.runStarted) {
      return;
    }

    const pointer = this.canvas.getPointer(ev.e);

    this.line.set({
      x2: pointer.x,
      y2: pointer.y,
      scaleX: 1,
      scaleY: 1,
    });

    this.triangle.set({
      left: pointer.x,
      top: pointer.y,
      scaleX: 1,
      scaleY: 1,
    });

    const angle = Calculate.lineAngle(this.line.x1, this.line.y1, this.line.x2, this.line.y2);
    this.triangle.angle = angle + 90;
    this.triangle.setCoords();
    this.line.setCoords();
    this.canvas.requestRenderAll();
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Escape) {
      //set isExternal = true don't send message to desktop application
      //arrow is not a link annotation
      this.cancelRun({ isExternal: true });
    }
  }

  cancelRun(args: { isExternal?: boolean }): void {
    this.objectsToSave.forEach((objectToSave) => {
      this.canvas.remove(objectToSave);
    });

    this.resetToolState();
    this.canvas.requestRenderAll();

    CallbackHandler.invoke({
      name: CANVAS_CALLBACK_NAME.cancelRunCallBack,
      type: 'notify',
      data: { isExternal: args.isExternal },
    });
  }

  protected resetToolState(): void {
    this.runStarted = false;

    this.objectsToSave.length = 0;

    super.resetToolState();
  }
}
