import { Injectable } from '@angular/core';
import { AnnotationStylesApi } from '@hcworkspace/shared/estimating/annotation-styles/api';
import { ActionType, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FabricFreehandHighlighterAnnotation } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import Constants from '../config/constants';
import { StyleConstants } from '../config/style-constants';
import { AnnotationObjectStyler } from '../core/annotation.object.styler';
import DataSerializer from '../core/data-serializer';
import { ObjectFactory } from '../core/object-factory';
import { ObjectUtils } from '../core/utilities.object';
import { CanvasToolHandler } from './tool.handler';

/**
 *  Freehand highlighting tool, remains active until enter is hit or right click end run
 */
@Injectable({
  providedIn: 'root',
})
export class FreehandHighlighterAnnotationToolHandler extends CanvasToolHandler {
  private objectsToSave: FabricFreehandHighlighterAnnotation[] = [];

  constructor(
    private annotationObjectStyler: AnnotationObjectStyler,
    private annotationStylesApi: AnnotationStylesApi,
    private dataSerializer: DataSerializer,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  isActive() {
    return (
      super.isActive() &&
      this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.freehandHighlighter
    );
  }

  getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.freehandHighlighter,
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

      const toolStroke = style.highlighterColor || style.lineColor;
      const color = this.annotationObjectStyler.convertHexToRGBA(
        toolStroke,
        StyleConstants.STYLE_OPTIONS.highlighterOpacity
      );

      this.canvas.freeDrawingBrush.color = color;

      const width = style.strokeWidth < 10 ? 10 : style.strokeWidth;
      this.canvas.freeDrawingBrush.width = width;

      this.options.stroke = toolStroke;
      this.options.opacity = StyleConstants.STYLE_OPTIONS.highlighterOpacity;
    }
  }

  onPathCreated(args: { path: fabric.Path }) {
    if (!this.options.groupId) {
      this.options.groupId = ObjectUtils.generateGuid();
    }

    const path = this.objectFactory.buildHighlighterPath(
      args.path,
      this.options
    ) as FabricFreehandHighlighterAnnotation;
    path.dirty = true;
    this.objectsToSave.push(path);

    const serializesObjects = this.dataSerializer.serializeAllObjects(this.objectsToSave);
    this.sharedGraphicalTakeoffFacade.setCurrentRunAnnotationGroup(serializesObjects);
  }

  onKeyDown(e) {
    if (e.which === Constants.KEY_CODES.Enter) {
      this.endRun();
    } else if (e.which === Constants.KEY_CODES.Escape) {
      this.cancelRun({ isExternal: false });
    }
  }

  endRun() {
    this.dataSerializer.saveObjects([...this.objectsToSave], {
      isNew: true,
      unCount: false,
      notify: false,
      context: null,
      actionType: ActionType.groupCreated,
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
}
