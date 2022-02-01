import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/annotations/util';
import _ from 'lodash';
import ActiveMode from '../+state/active-mode';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import Config from '../config/config';
import Constants, { MODES } from '../config/constants';
import CallbackHandler from '../core/callback-handler';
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

  constructor(protected dataSerializer: DataSerializer, protected utilities: Utilities, protected decoration: Decoration) {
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
        group = _.sortBy(group, 'ordinal');
        this.additionStarts = group.length;
        const lastPoint = _.last(group);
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
        ActiveTool.tool.activeSymbolPath = lastPoint.svgPath;
        ActiveTool.tool.svgWidth = lastPoint.width;
        ActiveTool.tool.svgHeight = lastPoint.height;
        this.options.counted = true;

        for (var i = 0; i < group.length; i++) {
          this.objectsToSave.push(group[i]);
        }
        this.additionStarted = true;
      }

      
      this.options.ordinal = this.options.ordinal + 1;
      this.options.width = 25;
      this.options.height = 25;
      
      /* This will be refactored as part of https://jira.trimble.tools/browse/HON-14547 */
      if (!ActiveTool.tool.drawingCompare) {
        let pCoords: { x: number; y: number };

        if (this.objectsToSave.length > 0 && PolarUtils.polarCountEnabled) {
          const previousPoint = this.objectsToSave[this.objectsToSave.length - 1];
          pCoords = PolarUtils.getPointerOrPolarCoords(event.e, previousPoint.left, previousPoint.top);
        } else {
          pCoords = this.canvas.getPointer(event.e);
        }
        const point = ObjectFactory.buildCircle(this.options, pCoords.x, pCoords.y) as any;
  
        this.utilities.setObjectSpecialStyle(point);
        this.canvas.add(point);
  
        // Temporarily lock created points so that they cannot be selected/moved during the run.
        point.selectable = false;
  
        if (ActiveTool.properties.pointText) {
          point.pointText = ActiveTool.properties.pointText;
          const pointText = Decoration.drawText(ActiveTool.properties.pointText, <any>{ "position": "top-right" });
          this.decoration.attach(point, pointText, Config.showPointText);
          point.updateDecorations(false);
          point.showDecorations(Config.showPointText);
        }
  
        this.objectsToSave.push(point);
        ActiveRun.run = this.objectsToSave;
        CallbackHandler.invoke({
          name: Constants.CALLBACK.getCurrentRunCallBack,
          type: 'notify',
          data: { currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run) },
        });
        this.canvas.requestRenderAll();
      }
    }

    this.isDraggedPoint = false;
  }

  onKeyDown(event) {
    /* This will be refactored as part of https://jira.trimble.tools/browse/HON-14547 */
    if (!ActiveTool.tool.drawingCompare) {
      if (event.which === Constants.KEY_CODES.Enter) {
        this.endRun({ runEndedFromCanvas: true }); //need to notify the outside world to end the run
      } else if (event.which === Constants.KEY_CODES.Escape) {
        if (this.objectsToSave.length > 1) {
          this.undoInRun();
        } else {
          this.cancelRun(false);
        }
      }
    }
  }

  onObjectModified() {
    this.isDraggedPoint = true;
  }

  endRun(args?: { continueRun?: boolean; notify?: boolean; runEndedFromCanvas?: boolean }) {
    if (!args) {
      args = {};
    }

    if (this.objectsToSave.length < 1) {
      this.cancelRun(!args.runEndedFromCanvas);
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
      runEnded: args.runEndedFromCanvas,
    });
    this.resetToolState();
  }

  cancelRun(external: boolean) {
    this.objectsToSave.forEach((annotation, index) => {
      if (ActiveTool.tool.isAddition && index < this.additionStarts) {
        //if addition don't erase the last point
      } else {
        ObjectUtils.destroy(annotation);
      }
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

  undoInRun() {
    if (this.objectsToSave.length - 1 < this.additionStarts || this.objectsToSave.length < 2) {
      this.cancelRun(false);
      return;
    }

    const lastPoint = this.objectsToSave.pop();
    this.canvas.remove(lastPoint);
    ObjectUtils.destroy(lastPoint);
    this.options.ordinal = this.options.ordinal - 1;

    this.canvas.requestRenderAll();
    ActiveRun.run = this.objectsToSave;

    CallbackHandler.invoke({
      name: Constants.CALLBACK.getCurrentRunCallBack,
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
