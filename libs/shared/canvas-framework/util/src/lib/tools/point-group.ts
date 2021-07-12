import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Constants from '../config/constants';
import CallbackHandler from '../core/callback-handler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import { AnnotationTool } from './tool.annotation';

/**
 *  Creates a collection of points used to count items on the canvas.
 *  Supports an optional SVG file path that will use that to render the point, otherwise it will default to a circle.
 *
 *  CanvasManager.init calls bindToolPointSVGGroup.
 *  Set ActiveTool.name = 'pointGroup' to activate.
 *
 *  Primary use is for the Count takeoff workflow. Each click creates a new circle the quantity of which is used to update the audit trail entry.
 *
 *  Callbacks:
 *  * self.CALLBACK.getCurrentRunCallBack
 *  * self.CALLBACK.cancelRunCallBack
 *  * self.CALLBACK.endRunCallBack
 */
export default class PointGroupTool extends AnnotationTool {
  private readonly objectsToSave: any[] = [];
  private isDraggedPoint = false;

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    if (!this.isDraggedPoint) {
      this.options.groupId = ActiveTool.tool.groupId;

      if (ActiveTool.tool.groupId) {
        this.options.groupId = ActiveTool.tool.groupId;
      }

      if (!this.options.groupId) {
        this.options.groupId = ObjectUtils.generateGuid();
        ActiveTool.tool.groupId = this.options.groupId;
      }

      if (ActiveTool.tool.takeoffId) {
        this.options.counted = true;
        this.options.takeoffId = ActiveTool.tool.takeoffId;
        this.options.takeoffItem = ActiveTool.tool.takeoffItem;
      }

      let pCoords: { x: number; y: number };

      if (this.objectsToSave.length > 0 && PolarUtils.isPolarActive()) {
        const previousPoint = this.objectsToSave[this.objectsToSave.length - 1];
        pCoords = PolarUtils.getPointerOrPolarCoords(event.e, previousPoint.left, previousPoint.top);
      } else {
        pCoords = this.canvas.getPointer(event.e);
      }

      this.options.ordinal = this.options.ordinal + 1;
      this.options.width = 25;
      this.options.height = 25;

      const point = ObjectFactory.buildCircle(this.options, pCoords.x, pCoords.y);

      Utilities.setObjectSpecialStyle(point);
      this.canvas.add(point);

      // Temporarily lock created points so that they cannot be selected/moved during the run.
      point.selectable = false;

      this.objectsToSave.push(point);

      ActiveRun.run = this.objectsToSave;

      CallbackHandler.invoke({
        name: Constants.CALLBACK.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: DataSerializer.serializeAllObjects(ActiveRun.run) },
      });

      this.canvas.requestRenderAll();
    }

    this.isDraggedPoint = false;
  }

  onKeyDown(event) {
    if (event.which === Constants.KEY_CODES.Enter) {
      this.endRun({ runEndedFromCanvas: true }); //need to notify the outside world to end the run
    } else if (event.which === Constants.KEY_CODES.Escape) {
      this.cancelRun(false);
    }
  }

  onObjectModified() {
    this.isDraggedPoint = true;
  }

  endRun(args?: { continueRun?: boolean; notify?: boolean; runEndedFromCanvas?: boolean }) {
    if (this.objectsToSave.length < 1) {
      return;
    }

    // Unlock all points that were locked during the run.
    this.objectsToSave.forEach((obj) => (obj.selectable = true));

    //command came from canvas, need to tell the outside world to save the data
    DataSerializer.saveObjects([...this.objectsToSave], {
      isNew: true,
      unCount: false,
      notify: true,
      runEnded: args.runEndedFromCanvas,
    });

    this.resetToolState();
  }

  cancelRun(external: boolean = false) {
    this.objectsToSave.forEach((annotation) => {
      ObjectUtils.destroy(annotation);
    });

    this.canvas.requestRenderAll();

    CallbackHandler.invoke({
      name: Constants.CALLBACK.cancelRunCallBack,
      type: 'notify',
      data: { external: external, groupId: this.options.groupId },
    });

    this.resetToolState();
  }

  isActive(): boolean {
    return ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.pointGroup;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
      ordinal: 0,
      counted: true,
      decorationText: null,
    };
  }

  protected resetToolState() {
    this.objectsToSave.length = 0;
    this.isDraggedPoint = false;

    super.resetToolState();
  }
}
