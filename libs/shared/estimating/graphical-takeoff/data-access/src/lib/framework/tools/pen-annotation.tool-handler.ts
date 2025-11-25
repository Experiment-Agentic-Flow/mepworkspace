import { inject, Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricPenAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import Utilities from '../core/utilities';
import { ObjectUtils } from '../core/utilities.object';
import { CanvasToolHandler } from './tool.handler';

/**
 *  Freehand highlighting tool, remains active until enter is hit or right click end run
 */
@Injectable({
  providedIn: 'root',
})
export class PenToolHandler extends CanvasToolHandler {
  private readonly annotationsApi = inject(AnnotationsApi);
  private readonly fabricAnnotationConverter = inject(FabricAnnotationConverter);

  private objectsToSave: FabricPenAnnotation[] = [];

  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationStylesApi: AnnotationStylesApi,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private objectFactory: ObjectFactory,
    private utilities: Utilities,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive() {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.pen;
  }

  getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.pen,
    };
  }

  onMouseUp() {
    if (this.canvas.isDrawingMode === true) {
      this.canvas.isDrawingMode = false;
    }
  }

  onMouseMove() {
    if (this.canvas.isDrawingMode === false) {
      this.canvas.isDrawingMode = true;

      const style = this.annotationStylesApi.activeStyle();

      const toolStroke = style.lineColor;
      const color = this.annotationObjectStyler.convertHexToRGBA(toolStroke, StyleConstants.STYLE_OPTIONS.penOpacity);

      this.canvas.freeDrawingBrush.color = color;
      this.canvas.freeDrawingBrush.width = style.strokeWidth;

      this.options.stroke = toolStroke;
      this.options.opacity = StyleConstants.STYLE_OPTIONS.penOpacity;
    }
  }

  onPathCreated(args: { path: fabric.Path }) {
    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
    }

    const path = this.objectFactory.buildPenPath(args.path, this.options) as FabricPenAnnotation;
    path.dirty = true;
    this.objectsToSave.push(path);

    this.setCurrentAnnotationGroup();
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      this.endRun();
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({ isExternal: false });
    }
  }

  endRun() {
    const objectsToSave = [...this.objectsToSave];
    this.utilities.moveObjectsToMainCanvas(objectsToSave);
    this.annotationSaveProcessor.saveAnnotationObjects(objectsToSave, {
      isNew: true,
      notify: false,
      context: null,
      actionType: ActionType.createGroup,
    });

    this.resetToolState();

    this.canvas.requestRenderAll();
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.canvas.remove(...this.objectsToSave);

    this.resetToolState();

    this.canvas.requestRenderAll();

    return {
      isExternal: args.isExternal,
    };
  }

  resetToolState() {
    this.objectsToSave.length = 0;

    this.canvas.isDrawingMode = false;

    super.resetToolState();
  }

  private setCurrentAnnotationGroup() {
    const currentGroup = this.fabricAnnotationConverter.toAnnotationGroups(this.objectsToSave)[0];
    this.annotationsApi.setCurrentAnnotationGroup(currentGroup);
  }
}
