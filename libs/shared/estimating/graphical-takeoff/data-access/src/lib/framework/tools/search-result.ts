import { CANVAS_CALLBACK_NAME } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { AnnotationsConstants, ObjectUtils } from '@hcworkspace/shared/estimating/annotations/util';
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
import { AnnotationTool } from './tool.annotation';

/** Search Results Tool
 *  Used to render the results of a pattern search
 */
export default class SearchResultsTool extends AnnotationTool {
  protected readonly objectsToSave: any[] = [];
  private additionStarts = 0;
  private additionStarted = false;

  constructor(
    private dataSerializer: DataSerializer,
    private decoration: Decoration,
    private objectFactory: ObjectFactory,
    utilities: Utilities
  ) {
    super(utilities);
  }

  isActive(): boolean {
    return (
      super.isActive() && ActiveTool.tool && AnnotationsConstants.GROUP_TYPE.searchResults === ActiveTool.tool.name
    );
  }

  onMouseUp(event): void {
    if (event.e.button !== 0 || ActiveMode.mode.name === MODES.pan) {
      return;
    }

    this.options.groupId = ActiveTool.tool.groupId;

    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
      ActiveTool.tool.groupId = this.options.groupId;
    }

    if (ActiveTool.tool.isAddition && !this.additionStarted) {
      var group = Selector.getObjectGroup(this.options.groupId);
      group = sortBy(group, 'ordinal');
      this.additionStarts = group.length;
      var lastPoint = last(group);
      this.setAdditionOptions(lastPoint);
      this.options.counted = true;

      for (var i = 0; i < group.length; i++) {
        this.objectsToSave.push(group[i]);
      }

      this.additionStarted = true;
    }
    const pointer = this.canvas.getPointer(event.e);

    this.options.ordinal = this.options.ordinal + 1;

    const point = this.objectFactory.buildCircle(this.options, pointer.x, pointer.y) as any;

    this.utilities.setObjectSpecialStyle(point);
    this.canvas.add(point);

    if (point.pointText) {
      const pointTextShow = Decoration.drawText(point.pointText, { position: 'top-right' });
      this.decoration.attach(point, pointTextShow, true);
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

  private setAdditionOptions(lastPoint) {
    this.options.baseFill = lastPoint.baseFill;
    this.options.baseStroke = lastPoint.baseStroke;
    this.options.baseVertexStroke = lastPoint.baseVertexStroke;
    this.options.circleStyle = lastPoint.circleStyle;
    this.options.customDescription = lastPoint.customDescription;
    this.options.description = lastPoint.description;
    this.options.fill = lastPoint.fill;
    this.options.jobId = lastPoint.jobId;
    this.options.jobName = lastPoint.jobName;
    this.options.layerId = lastPoint.layerId;
    this.options.locked = Boolean(lastPoint.locked);
    this.options.multiPageId = lastPoint.multiPageId;
    this.options.opacity = lastPoint.opacity;
    this.options.ordinal = lastPoint.ordinal;
    this.options.pointText = lastPoint.pointText || '';
    this.options.radius = lastPoint.radius;
    this.options.stroke = lastPoint.stroke;
    this.options.strokeWidth = lastPoint.strokeWidth;
    this.options.styleId = lastPoint.styleId;
    this.options.symbolPointId = lastPoint.symbolPointId;
    this.options.takeoffId = lastPoint.takeoffId;
    this.options.takeoffItem = lastPoint.takeoffItem;
    this.options.vertexStroke = lastPoint.stroke;
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      this.endRun();
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({ isExternal: false });
    }
  }

  endRun(): void {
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
    this.objectsToSave.forEach((obj, index) => {
      if (ActiveTool.tool.isAddition && index < this.additionStarts) {
        //if addition dont erase the last vertex
      } else {
        ObjectUtils.destroy(obj);
      }
    });
    this.canvas.requestRenderAll();

    const data = {
      isExternal: args.isExternal,
    };
    this.resetToolState();

    return data;
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: 'searchResults',
      ordinal: 0,
      counted: true,
      locked: false,
      decorationText: '',
      pointText: null,
      fill: '',
      stroke: '',
      baseFill: '',
      baseStroke: '',
      strokeWidth: '',
      baseVertexStroke: '',
      vertexStroke: '',
      jobId: '',
      jobName: '',
      description: '',
      radius: 0,
      takeoffId: '',
      takeoffItem: null,
    };
  }

  protected resetToolState(): void {
    this.objectsToSave.length = 0;
    this.additionStarts = 0;
    this.additionStarted = false;

    super.resetToolState();
  }
}
