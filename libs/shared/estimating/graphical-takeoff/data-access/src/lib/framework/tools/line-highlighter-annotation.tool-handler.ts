import { inject, Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { ActionType, AnnotationGroupType, CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricLineHighlighterAnnotation,
  FabricLineHighlighterCircleAnnotation,
  FabricLineHighlighterLineAnnotation,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Connection from '../core/connection';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { FabricAnnotationUtils } from '../utils/fabric-annotation-utils';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class LineHighlighterAnnotationToolHandler extends CanvasToolHandler {
  private readonly fabricAnnotationUtils = inject(FabricAnnotationUtils);

  private runStarted = false;
  private lineInProgress: FabricLineHighlighterLineAnnotation;
  private readonly objectsToSave: FabricLineHighlighterAnnotation[] = [];

  constructor(
    private annotationStylesApi: AnnotationStylesApi,
    private connection: Connection,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private objectFactory: ObjectFactory,
    private utilities: Utilities,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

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
    this.canvas.add(circle);

    const previousLine = this.lineInProgress;
    this.lineInProgress = this.buildLine(coords);
    this.canvas.add(this.lineInProgress);

    const connections: ObjectConnection[] = [{ attach: 'start', line: this.lineInProgress }];
    if (previousLine) {
      connections.push({
        attach: 'end',
        line: previousLine,
      });
      this.objectsToSave.push(previousLine);
    }
    this.connection.connect(circle, connections);

    this.objectsToSave.push(circle);

    this.setCurrentAnnotationGroup();

    this.canvas.requestRenderAll();
  }

  onMouseMove(event) {
    if (!this.runStarted) {
      return;
    }

    const pCoords = PolarUtils.getPointerOrPolarCoords(event, this.lineInProgress.x1, this.lineInProgress.y1);
    this.lineInProgress.set({ x2: pCoords.x, y2: pCoords.y }).set('scaleX', 1).set('scaleY', 1);
    this.lineInProgress.setCoords();

    if (DisconnectUtils.isDisconnectActive()) {
      this.lineInProgress.counted = false;
      this.lineInProgress.length = 0;
      this.lineInProgress.opacity = 0;
    } else {
      this.lineInProgress.counted = true;
      this.lineInProgress.opacity = StyleConstants.STYLE_OPTIONS.highlighterOpacity;
    }

    this.canvas.requestRenderAll();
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
    // at least 3 objects: circle + line + circle
    return this.objectsToSave.length >= 3;
  }

  endRun() {
    if (!this.canEndRun()) {
      return;
    }

    const lastCircle = this.objectsToSave[this.objectsToSave.length - 1] as FabricLineHighlighterCircleAnnotation;
    lastCircle.removeConnection(this.lineInProgress.id);
    this.canvas.remove(this.lineInProgress);

    this.utilities.moveObjectsToMainCanvas([...this.objectsToSave]);
    this.annotationSaveProcessor.saveAnnotationObjects([...this.objectsToSave], {
      isNew: true,
      notify: false,
      actionType: ActionType.createGroup,
    });
    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.canvas.remove(...this.objectsToSave, this.lineInProgress);
    this.canvas.requestRenderAll();

    this.resetToolState();

    return {
      isExternal: args.isExternal,
    };
  }

  private buildLine({ x, y }) {
    const style = this.annotationStylesApi.activeStyle();
    const color = style.highlighterColor || style.lineColor;

    this.options.ordinal++;
    this.options.stroke = color;
    this.options.opacity = StyleConstants.STYLE_OPTIONS.highlighterOpacity;

    const line = this.objectFactory.buildLine(this.options, [x, y, x, y]) as FabricLineHighlighterLineAnnotation;

    line.baseStroke = color;
    line.strokeWidth = style.highlighterWidth || style.strokeWidth;

    return line;
  }

  private buildCircle({ x, y }) {
    this.options.ordinal++;

    const circle = this.objectFactory.buildCircle(this.options, x, y) as any;

    // almost invisible, but with just enough opacity to be selectable
    circle.counted = false;
    circle.opacity = 0.01;

    return circle;
  }

  private getNextPointCoords(mouseEvent) {
    let x: number, y: number;
    if (this.lineInProgress) {
      x = this.lineInProgress.x2;
      y = this.lineInProgress.y2;
    } else {
      const pointer = this.canvas.getPointer(mouseEvent.e);
      x = pointer.x;
      y = pointer.y;
    }
    return { x, y };
  }

  protected resetToolState() {
    this.objectsToSave.length = 0;
    this.lineInProgress = undefined;
    this.runStarted = false;

    super.resetToolState();
  }

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.lineHighlighter,
      lockScalingX: false,
      lockScalingY: false,
      ordinal: 0,
      circleStyle: CircleStyle.circle,
      strokeDashArray: null,
      detailScaleMultiplier: null,
    };
  }

  isActive(): boolean {
    return (
      super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.lineHighlighter
    );
  }
}
