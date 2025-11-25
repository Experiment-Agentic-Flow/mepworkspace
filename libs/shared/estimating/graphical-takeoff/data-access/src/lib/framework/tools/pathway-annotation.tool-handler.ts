import { inject, Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroupType, CircleStyle } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricPathwayAnnotation,
  FabricPathwayCircleAnnotation,
  FabricPathwayLineAnnotation,
  ObjectConnection,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import Connection from '../core/connection';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { PolarUtils } from '../core/utilities.polar';
import { CanvasToolHandler } from './tool.handler';

@Injectable({
  providedIn: 'root',
})
export class PathwayAnnotationToolHandler extends CanvasToolHandler {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);

  private runStarted = false;
  private readonly lines: FabricPathwayLineAnnotation[] = [];
  private readonly objectsToSave: FabricPathwayAnnotation[] = [];

  constructor(
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private annotationStylesApi: AnnotationStylesApi,
    private connection: Connection,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private translocoService: TranslocoService,
    private utilities: Utilities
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
    const lastCircle = this.objectsToSave[this.objectsToSave.length - 1] as FabricPathwayCircleAnnotation;
    lastCircle.removeConnection(line.id);
    this.canvas.remove(line);

    const objectsToSave = [...this.objectsToSave];
    this.utilities.moveObjectsToMainCanvas(objectsToSave);

    this.annotationSaveProcessor.saveAnnotationObjects(objectsToSave, {
      isNew: true,
      notify: false,
      actionType: ActionType.createGroup,
    });

    this.resetToolState();
    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    if (this.objectsToSave.length) {
      this.canvas.remove(...this.objectsToSave);
    }
    this.canvas.requestRenderAll();

    this.resetToolState();

    return {
      isExternal: args.isExternal,
    };
  }

  private buildLine({ x, y }) {
    const style = this.annotationStylesApi.activeStyle();
    const color = style.lineColor;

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

  protected resetToolState() {
    this.objectsToSave.length = 0;
    this.lines.length = 0;
    this.runStarted = false;

    super.resetToolState();
  }

  private setCurrentAnnotationGroup() {
    if (this.objectsToSave.length > 2) {
      const currentGroup = this.fabricAnnotationConverter.toAnnotationGroups(this.objectsToSave)[0];
      this.annotationsApi.setCurrentAnnotationGroup(currentGroup);
    } else {
      this.annotationsApi.resetCurrentAnnotationGroup();
    }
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
