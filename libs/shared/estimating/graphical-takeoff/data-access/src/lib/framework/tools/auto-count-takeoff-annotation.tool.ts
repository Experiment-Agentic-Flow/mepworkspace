import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import {
  CANVAS_CALLBACK_NAME,
  FabricAutoCountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { last, sortBy } from 'lodash';
import ActiveRun from '../+state/active-run';
import ActiveTool from '../+state/active-tool';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import Constants from '../config/constants';
import CallbackInvoker from '../core/callback-invoker';
import { CancelRunCallBackData } from '../core/callback.data';
import DataSerializer from '../core/data-serializer';
import Decoration from '../core/decoration';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { CanvasToolHandler } from './tool.annotation';

@Injectable({
  providedIn: 'root',
})
export class AutoCountTakeoffAnnotationToolHandler extends CanvasToolHandler {
  protected readonly objectsToSave: FabricAutoCountTakeoffAnnotation[] = [];
  private additionStarts = 0;
  private additionStarted = false;

  constructor(
    private dataSerializer: DataSerializer,
    private decoration: Decoration,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    utilities: Utilities
  ) {
    super(sharedGraphicalTakeoffFacade, utilities);
  }

  isActive(): boolean {
    return super.isActive() && ActiveTool.tool && AnnotationGroupType.autoCountTakeoff === ActiveTool.tool.name;
  }

  onMouseUp(event): void {
    if (event.e.button !== 0) {
      return;
    }

    this.options.groupId = ActiveTool.tool.groupId;

    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
      ActiveTool.tool.groupId = this.options.groupId;
    }

    if (ActiveTool.tool.isAddition && !this.additionStarted) {
      let group = Selector.getObjectGroup(this.options.groupId) as FabricAutoCountTakeoffAnnotation[];
      group = sortBy(group, 'ordinal');

      this.additionStarts = group.length;

      const lastPoint = last(group) as FabricAutoCountTakeoffAnnotation;
      this.setAdditionOptions(lastPoint);
      this.options.counted = true;

      this.objectsToSave.push(...group);

      this.additionStarted = true;
    }
    const pointer = this.canvas.getPointer(event.e);

    this.options.ordinal = this.options.ordinal + 1;

    const point = this.objectFactory.buildCircle(
      this.options,
      pointer.x,
      pointer.y
    ) as FabricAutoCountTakeoffAnnotation;

    this.utilities.setObjectSpecialStyle(point);
    this.canvas.add(point);

    if (point.pointText) {
      const pointTextShow = Decoration.drawText(point.pointText, { position: 'top-right' });
      this.decoration.attach(point, pointTextShow, true);
      if ('decorations' in point) {
        point.updateDecorations(false);
        point.showDecorations(Config.showPointText);
      }
    }

    this.objectsToSave.push(point);
    ActiveRun.run = this.objectsToSave;

    CallbackInvoker.invokeNotify(CANVAS_CALLBACK_NAME.getCurrentRunCallBack, {
      currentRun: this.dataSerializer.serializeAllObjects(ActiveRun.run),
    });

    this.canvas.requestRenderAll();
  }

  private setAdditionOptions(lastPoint: FabricAutoCountTakeoffAnnotation) {
    this.options.baseFill = lastPoint.baseFill;
    this.options.baseStroke = lastPoint.baseStroke;
    this.options.baseVertexStroke = lastPoint.baseVertexStroke;
    this.options.circleStyle = lastPoint.circleStyle;
    this.options.customDescription = lastPoint.customDescription;
    this.options.sourceName = lastPoint.sourceName;
    this.options.description = lastPoint.description;
    this.options.fill = lastPoint.fill;
    this.options.layerId = lastPoint.layerId;
    this.options.locked = Boolean(lastPoint.locked);
    this.options.multiPageId = lastPoint.multiPageId;
    this.options.opacity = lastPoint.opacity;
    this.options.ordinal = lastPoint.ordinal;
    this.options.pointText = lastPoint.pointText || '';
    this.options.pointTextBackground = lastPoint.pointTextBackground;
    this.options.pointTextColor = lastPoint.pointTextColor;
    this.options.radius = lastPoint.radius;
    this.options.stroke = lastPoint.stroke;
    this.options.strokeWidth = lastPoint.strokeWidth;
    this.options.styleId = lastPoint.styleId;
    this.options.symbolPointId = lastPoint.symbolPointId;
    this.options.takeoffId = lastPoint.takeoffId;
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
      description: '',
      radius: 0,
      takeoffId: '',
    };
  }

  protected resetToolState(): void {
    this.objectsToSave.length = 0;
    this.additionStarts = 0;
    this.additionStarted = false;

    super.resetToolState();
  }
}
