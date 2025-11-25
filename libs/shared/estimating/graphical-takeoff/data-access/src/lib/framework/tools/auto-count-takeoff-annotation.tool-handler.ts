import { inject, Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  AutoCountTakeoffAnnotationTool,
  FabricAutoCountTakeoffAnnotation,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { last, sortBy } from 'lodash';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Config from '../config/config';
import Constants from '../config/constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Decoration from '../core/decoration';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import WorkspaceUtil from '../core/utilities.workspace';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class AutoCountTakeoffAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);

  protected readonly objectsToSave: FabricAutoCountTakeoffAnnotation[] = [];
  private additionStarts = 0;
  private additionStarted = false;

  constructor(
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private decoration: Decoration,
    private objectFactory: ObjectFactory,
    private utilities: Utilities,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private workspaceUtil: WorkspaceUtil
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive(): boolean {
    return (
      super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name == AnnotationGroupType.autoCountTakeoff
    );
  }

  onMouseUp(event): void {
    if (event.e.button !== 0) {
      return;
    }

    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as AutoCountTakeoffAnnotationTool;

    this.options.groupId = tool.addToGroupId;

    if (!this.additionStarted) {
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

    const { workspaceId } = this.workspaceUtil.getDetailScale(point);
    point.workspaceId = workspaceId;

    this.objectsToSave.push(point);

    this.setCurrentAnnotationGroup();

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
    this.utilities.moveObjectsToMainCanvas(this.objectsToSave);

    this.annotationSaveProcessor.saveAnnotationObjects(this.objectsToSave, {
      isNew: false,
      notify: true,
      context: null,
      runEnded: true,
      actionType: ActionType.addToRun,
    });
    this.resetToolState();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.objectsToSave.forEach((obj, index) => {
      if (index < this.additionStarts) {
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

  private setCurrentAnnotationGroup() {
    const currentGroup = this.fabricAnnotationConverter.toAnnotationGroups(this.objectsToSave)[0];
    this.annotationsApi.setCurrentAnnotationGroup(currentGroup);
  }
}
