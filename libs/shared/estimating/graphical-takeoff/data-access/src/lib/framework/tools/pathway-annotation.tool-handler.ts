import { inject, Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType, CircleStyle, PathwayAnnotation } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricPathwayAnnotation,
  FabricPathwayCircleAnnotation,
  FabricPathwayLineAnnotation,
  ObjectConnection,
  PathwayAnnotationTool,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import ActiveCanvas from '../+state/active-canvas';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import { AnnotationSaveProcessor } from '../core/annotation-save-processor';
import Connection from '../core/connection';
import { ObjectFactory } from '../core/object-factory';
import Selector from '../core/selector';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { CursorEventsProcessor } from '../events/cursor-events.processor';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class PathwayAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationSaveProcessor = inject(AnnotationSaveProcessor);
  private readonly annotationStylesApi = inject(AnnotationStylesApi);
  private readonly connection = inject(Connection);
  private readonly cursorEventsProcessor = inject(CursorEventsProcessor);
  private readonly fabricAnnotationUtils = inject(FabricAnnotationUtils);
  private readonly objectFactory = inject(ObjectFactory);
  private readonly translocoService = inject(TranslocoService);
  private readonly utilities = inject(Utilities);
  private readonly annotationsApi = inject(AnnotationsApi);

  private runStarted = false;
  private readonly lines: FabricPathwayLineAnnotation[] = [];
  private readonly objectsToSave: FabricPathwayAnnotation[] = [];

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }

    this.runStarted = true;

    if (this.options.groupId === '') {
      this.options.groupId = ObjectUtils.generateGuid();
    }

    const coords = this.getNextPointCoords(event);

    const circle = this.buildCircle(coords);
    const line = this.buildLine(coords);

    const connections: ObjectConnection[] = [{ attach: 'start', line }];
    const previousLine = this.lines[this.lines.length - 2];
    if (previousLine) {
      connections.push({
        attach: 'end',
        line: previousLine,
      });
    }
    this.connection.connect(circle, connections);

    this.objectsToSave.push(circle);
    this.canvas.add(circle);
    this.objectsToSave.push(line);
    this.canvas.add(line);

    this.setCurrentAnnotationGroup();

    this.canvas.requestRenderAll();
  }

  onMouseMove(event) {
    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as PathwayAnnotationTool;
    if (tool.addToGroupId && !this.runStarted) {
      this.startAddition();
    }

    if (!this.runStarted) {
      return;
    }

    this.moveToPointer(this.canvas.getPointer(event));
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      this.endRun();
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({ isExternal: true });
    }
  }

  private setCurrentAnnotationGroup() {
    const objects = this.canEndRun() ? this.objectsToSave : [];
    this.fabricAnnotationUtils.setCurrentAnnotationGroup(objects);
  }

  private canEndRun() {
    return this.objectsToSave.length > 0 && this.lines.length >= 2;
  }

  endRun() {
    if (!this.canEndRun()) {
      return;
    }

    const line = this.objectsToSave.pop();
    const lastCircle = this.objectsToSave[this.objectsToSave.length - 1] as FabricPathwayCircleAnnotation;
    lastCircle.removeConnection(line.id);
    this.canvas.remove(line);

    const objectsToSave = [...this.objectsToSave];
    this.utilities.moveObjectsToMainCanvas(objectsToSave);

    this.annotationSaveProcessor.commitPendingAnnotationGroup(this.options.groupId);

    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as PathwayAnnotationTool;
    if (tool.addToGroupId) {
      this.objectsToSave.forEach((obj) => {
        ActiveCanvas.foregroundCanvas.remove(obj);
      });
      this.annotationsApi.discardPendingAnnotationGroups([this.options.groupId]);
    } else {
      this.objectsToSave.forEach((obj) => {
        ObjectUtils.destroy(obj);
      });
    }

    this.canvas.requestRenderAll();

    this.resetToolState();

    return {
      isExternal: args.isExternal,
    };
  }

  undoInRun() {
    if (this.lines.length < 2) {
      this.canvas.fire(Constants.EVENTS.cancelRun, { isExternal: false });

      return;
    }

    this.lines.pop();

    const lastLine = this.objectsToSave.pop(); // remove line in progress
    const lastCircle = this.objectsToSave.pop(); // remove last circle

    ObjectUtils.destroy(lastLine);
    ObjectUtils.destroy(lastCircle);

    this.options.ordinal = this.options.ordinal - 2;

    this.moveToPointer(this.cursorEventsProcessor.getMostRecentPointer());

    this.setCurrentAnnotationGroup();

    this.canvas.requestRenderAll();
  }

  private buildLine({ x, y }) {
    const style = this.annotationStylesApi.activeStyle();
    const color = this.options.baseStroke || this.options.stroke || style.lineColor;

    this.options.ordinal++;
    this.options.stroke = color;
    this.options.opacity = StyleConstants.STYLE_OPTIONS.pathwayOpacity;

    const line = this.objectFactory.buildLine(this.options, [x, y, x, y]) as FabricPathwayLineAnnotation;
    line.counted = true;
    line.baseStroke = color;
    line.strokeWidth = 40;
    line.customDescription = this.getCustomDescription();

    this.lines.push(line);
    return line;
  }

  private buildCircle({ x, y }) {
    this.options.ordinal++;

    const circle = this.objectFactory.buildCircle(this.options, x, y) as FabricPathwayCircleAnnotation;
    circle.counted = true;
    circle.customDescription = this.getCustomDescription();

    // almost invisible, but with just enough opacity to be selectable
    circle.opacity = 0.01;

    return circle;
  }

  private getCustomDescription() {
    return this.objectFactory.getIndexedValue(
      this.translocoService.translate('sharedGraphicalTakeoffFeature.takeoff.pathway'),
      'customDescription',
      AnnotationGroupType.pathway
    );
  }

  private getNextPointCoords(mouseEvent) {
    let x: number, y: number;
    if (this.lines.length < 1) {
      const pointer = this.canvas.getPointer(mouseEvent.e);
      x = pointer.x;
      y = pointer.y;
    } else {
      const line = this.lines[this.lines.length - 1];
      x = line.x2;
      y = line.y2;
    }
    return { x, y };
  }

  private startAddition() {
    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as PathwayAnnotationTool;

    this.runStarted = true;
    this.options.groupId = tool.addToGroupId;
    const group = Selector.getObjectGroup(this.options.groupId) as FabricPathwayAnnotation[];
    this.options.ordinal = group.length;

    const { lastCircle, lastLine } = this.getObjectsToAddTo(group, tool.additionStartId);
    const startPoints = { x: lastCircle.left, y: lastCircle.top };
    Object.assign(this.options, this.getAdditionOptions(lastCircle, lastLine));

    const line = this.buildLine(startPoints);
    this.canvas.add(line);

    const connection: ObjectConnection[] = [{ attach: 'start', line }];
    this.connection.connect(lastCircle, connection);

    this.objectsToSave.push(...group);
    this.objectsToSave.push(line);
  }

  private getObjectsToAddTo(
    group: PathwayAnnotation[],
    additionStartId?: string
  ): {
    lastCircle: FabricPathwayCircleAnnotation;
    lastLine: FabricPathwayLineAnnotation;
  } {
    const indexOfAdditionStart = additionStartId
      ? group.findIndex((obj) => obj.id === additionStartId)
      : group.length - 1;

    const lastCircle = group[indexOfAdditionStart] as FabricPathwayCircleAnnotation;
    const lastLine = lastCircle.connections[0]?.line;
    return { lastCircle, lastLine };
  }

  private getAdditionOptions(lastCircle: FabricPathwayCircleAnnotation, lastLine: FabricPathwayLineAnnotation) {
    return {
      baseFill: lastCircle.baseFill,
      baseStroke: lastLine.baseStroke,
      baseVertexStroke: lastCircle.baseVertexStroke,
      customDescription: lastCircle.customDescription,
      sourceName: lastCircle.sourceName,
      description: lastCircle.description,
      detailScaleMultiplier: lastCircle.detailScaleMultiplier,
      fill: lastCircle.baseFill,
      layerId: lastLine.layerId,
      locked: Boolean(lastCircle.locked),
      multiPageId: lastCircle.multiPageId,
      opacity: lastCircle.opacity,
      radius: lastCircle.radius,
      stroke: lastLine.baseStroke,
      strokeWidth: lastCircle.strokeWidth,
      styleId: lastLine.styleId,
      vertexStroke: lastCircle.baseVertexStroke,
      workspaceId: lastCircle.workspaceId,
    };
  }

  private moveToPointer(pointer: { x: number; y: number }) {
    const lineInProgress = this.lines[this.lines.length - 1];

    const pCoords = PolarUtils.getPolarCoords(pointer, lineInProgress.x1, lineInProgress.y1);
    lineInProgress.set({ x2: pCoords.x, y2: pCoords.y, scaleX: 1, scaleY: 1 });
    lineInProgress.setCoords();

    this.canvas.requestRenderAll();
  }

  protected resetToolState() {
    this.objectsToSave.length = 0;
    this.lines.length = 0;
    this.runStarted = false;

    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.pathway,
      ordinal: 0,
      circleStyle: CircleStyle.circle,
    };
  }

  isActive(): boolean {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.pathway;
  }
}
