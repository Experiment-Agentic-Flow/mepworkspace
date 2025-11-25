import { inject, Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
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
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { DisconnectUtils } from '../core/utilities.disconnect';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class LineHighlighterAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);

  private runStarted = false;
  private readonly lines: FabricLineHighlighterLineAnnotation[] = [];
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
    if (!this.runStarted) {
      return;
    }

    const line = this.lines[this.lines.length - 1];

    const pCoords = PolarUtils.getPointerOrPolarCoords(event, line.x1, line.y1);
    line.set({ x2: pCoords.x, y2: pCoords.y }).set('scaleX', 1).set('scaleY', 1);
    line.setCoords();

    if (DisconnectUtils.isDisconnectActive()) {
      line.counted = false;
      line.length = 0;
      line.opacity = 0;
    } else {
      line.counted = true;
      line.opacity = StyleConstants.STYLE_OPTIONS.highlighterOpacity;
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

  endRun() {
    if (!(this.objectsToSave.length > 0 && this.lines.length >= 2)) {
      return;
    }

    const line = this.objectsToSave.pop();
    const lastCircle = this.objectsToSave[this.objectsToSave.length - 1] as FabricLineHighlighterCircleAnnotation;
    lastCircle.removeConnection(line.id);
    this.canvas.remove(line);

    const objectsToSave = [...this.objectsToSave];
    this.utilities.moveObjectsToMainCanvas(objectsToSave);
    this.annotationSaveProcessor.saveAnnotationObjects([...objectsToSave], {
      isNew: true,
      notify: false,
      actionType: ActionType.createGroup,
    });
    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.canvas.remove(...this.objectsToSave);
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

    this.lines.push(line);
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

  protected resetToolState() {
    this.objectsToSave.length = 0;
    this.lines.length = 0;
    this.runStarted = false;

    super.resetToolState();
  }

  private setCurrentAnnotationGroup() {
    if (this.objectsToSave.length > 0 && this.lines.length >= 2) {
      const currentGroup = this.fabricAnnotationConverter.toAnnotationGroups(this.objectsToSave)[0];
      this.annotationsApi.setCurrentAnnotationGroup(currentGroup);
    } else {
      this.annotationsApi.resetCurrentAnnotationGroup();
    }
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
