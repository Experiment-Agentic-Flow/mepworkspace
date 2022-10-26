import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/canvas-framework/model';
import last from 'lodash/last';
import sortBy from 'lodash/sortBy';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import CallbackInvoker, { CancelRunCallBackData } from '../core/callback-invoker';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { PolarUtils } from '../core/utilities.polar';
import { AnnotationTool } from './tool.annotation';

/**
 *  Creates a collection of points used to count items on the canvas.
 *
 *  Primary use is for the Count takeoff workflow. Each click creates a new circle the quantity of which is used to update the audit trail entry.
 */
export default class PointGroupTool extends AnnotationTool {
  protected readonly objectsToSave: any[] = [];
  private isDraggedPoint = false;
  private additionStarted = false;
  private additionStarts: number = 0;

  constructor(private dataSerializer: DataSerializer, private utilities: Utilities, private decoration: Decoration) {
    super();
  }

  onMouseUp(event) {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }

    if (!this.isDraggedPoint) {
      this.options.groupId = ActiveTool.tool.groupId;

      if (!this.options.groupId) {
        this.options.groupId = ObjectUtils.generateGuid();
        ActiveTool.tool.groupId = this.options.groupId;
      }

      if (ActiveTool.tool.takeoffId) {
        this.options.counted = true;
        this.options.takeoffId = ActiveTool.tool.takeoffId;
        this.options.takeoffItem = ActiveTool.tool.takeoffItem;
      }

      if (ActiveTool.tool.isAddition && !this.additionStarted) {
        let group = Selector.getObjectGroup(this.options.groupId);
        group = sortBy(group, 'ordinal');
        this.additionStarts = group.length;
        const lastPoint = last(group);
        this.options.ordinal = lastPoint.ordinal;
        this.options.fill = lastPoint.fill;
        this.options.stroke = lastPoint.stroke;
        this.options.radius = lastPoint.radius;
        this.options.baseFill = lastPoint.baseFill;
        this.options.baseStroke = lastPoint.baseStroke;
        this.options.baseVertexStroke = lastPoint.baseVertexStroke;
        this.options.vertexStroke = lastPoint.stroke;
        this.options.strokeWidth = lastPoint.strokeWidth;
        this.options.takeoffId = lastPoint.takeoffId;
        this.options.takeoffItem = lastPoint.takeoffItem;
        this.options.jobId = lastPoint.jobId;
        this.options.jobName = lastPoint.jobName;
        this.options.description = lastPoint.description;
        this.options.customDescription = lastPoint.customDescription;
        ActiveTool.tool.activeSymbolPath = lastPoint.svgPath;
        ActiveTool.tool.svgWidth = lastPoint.width;
        ActiveTool.tool.svgHeight = lastPoint.height;
        this.options.counted = true;

        for (var i = 0; i < group.length; i++) {
          this.objectsToSave.push(group[i]);
        }
        this.additionStarted = true;
      }

      let pCoords: { x: number; y: number };

      if (this.objectsToSave.length > 0 && PolarUtils.polarCountEnabled) {
        const previousPoint = this.objectsToSave[this.objectsToSave.length - 1];
        pCoords = PolarUtils.getPointerOrPolarCoords(event.e, previousPoint.left, previousPoint.top);
      } else {
        pCoords = this.canvas.getPointer(event.e);
      }

      this.options.ordinal = this.options.ordinal + 1;
      this.options.width = 25;
      this.options.height = 25;

      const point = ObjectFactory.buildCircle(this.options, pCoords.x, pCoords.y) as any;

      this.utilities.setObjectSpecialStyle(point);
      this.canvas.add(point);

      // Temporarily lock created points so that they cannot be selected/moved during the run.
      point.selectable = false;

      if (ActiveTool.properties.pointText) {
        point.pointText = ActiveTool.properties.pointText;
        const pointText = Decoration.drawText(ActiveTool.properties.pointText, <any>{ position: 'top-right' });
        this.decoration.attach(point, pointText, Config.showPointText);
        point.updateDecorations(false);
        point.showDecorations(Config.showPointText);
      }

      this.objectsToSave.push(point);

      ActiveRun.run = this.objectsToSave;

      CallbackInvoker.invoke({
        name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
        type: 'notify',
        data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
      });

      this.canvas.requestRenderAll();
    }

    this.isDraggedPoint = false;
  }

  onKeyDown(event) {
    if (event.which === Constants.KEY_CODES.Enter) {
      this.endRun({});
    }
  }

  onObjectModified() {
    this.isDraggedPoint = true;
  }

  endRun(args?: { continueRun?: boolean; notify?: boolean }) {
    if (!args) {
      args = {};
    }

    if (this.objectsToSave.length < 1) {
      this.cancelRun({ isExternal: false });
      return;
    }

    // Unlock all points that were locked during the run.
    this.objectsToSave.forEach((obj) => (obj.selectable = true));

    //command came from canvas, need to tell the outside world to save the data
    this.dataSerializer.saveObjects([...this.objectsToSave], {
      isNew: !Boolean(ActiveTool.tool.isAddition),
      unCount: false,
      notify: true,
      context: null,
      runEnded: true,
    });
    this.resetToolState();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunCallBackData {
    this.objectsToSave.forEach((annotation, index) => {
      if (ActiveTool.tool.isAddition && index < this.additionStarts) {
        //if addition don't erase the last point
      } else {
        ObjectUtils.destroy(annotation);
      }
    });

    this.canvas.requestRenderAll();

    const data = {
      isExternal: args.isExternal,
      groupId: this.options.groupId,
    };

    this.resetToolState();

    return data;
  }

  isActive(methodName?: keyof AnnotationTool): boolean {
    return (
      super.isActive() &&
      ActiveTool.tool &&
      ActiveTool.tool.name === AnnotationsConstants.GROUP_TYPE.pointGroup &&
      (Config.isValidScale(Config.DRAWINGSCALE) || methodName === 'cancelRun')
    );
  }

  undoInRun() {
    if (this.objectsToSave.length - 1 < this.additionStarts || this.objectsToSave.length < 2) {
      const isExternal = !Boolean(ActiveTool.tool.takeoffId);
      // fire cancelRun to go via AnnotationToolsHandler which invokes all necessary callbacks
      this.canvas.fire(Constants.EVENTS.cancelRun, { isExternal });

      return;
    }

    const lastPoint = this.objectsToSave.pop();
    this.canvas.remove(lastPoint);
    ObjectUtils.destroy(lastPoint);
    this.options.ordinal = this.options.ordinal - 1;

    this.canvas.requestRenderAll();
    ActiveRun.run = this.objectsToSave;

    CallbackInvoker.invoke({
      name: CANVAS_CALLBACK_NAME.getCurrentRunCallBack,
      type: 'notify',
      data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
    });
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationsConstants.GROUP_TYPE.pointGroup,
      ordinal: 0,
      counted: true,
      decorationText: null,
      takeoffId: null,
      pointText: null,
    };
  }

  protected resetToolState() {
    this.objectsToSave.length = 0;
    this.isDraggedPoint = false;
    this.additionStarted = false;
    this.additionStarts = 0;

    super.resetToolState();
  }
}
