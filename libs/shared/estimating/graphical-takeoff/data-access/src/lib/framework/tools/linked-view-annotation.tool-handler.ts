import { Injectable } from '@angular/core';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { CancelRunData } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  FabricLinkedViewAnnotation,
  LinkedViewAnnotationTool,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import ActiveCanvas from '../+state/active-canvas';
import { SharedGraphicalTakeoffFacade } from '../../+state/shared-graphical-takeoff.facade';
import { LinkedViewService } from '../../services/linked-view.service';
import AnnotationSaveProcessor from '../core/annotation-save-processor';
import { FabricAnnotationConverter } from '../core/fabric-annotation-converter';
import { ObjectFactory } from '../core/object-factory';
import { ObjectUtils } from '../core/utilities.object';
import { CanvasToolHandler } from './tool.handler';

/**
 * Creates a link between annotations on the same or different drawings. This tool creates a hover status for the link
 * point that is captured in the cursor events handler.
 */
@Injectable({
  providedIn: 'root',
})
export class LinkedViewAnnotationToolHandler extends CanvasToolHandler {
  private currentLinkAnnotations: FabricLinkedViewAnnotation[] = [];

  constructor(
    private annotationsApi: AnnotationsApi,
    private annotationSerializer: AnnotationSerializer,
    private annotationSaveProcessor: AnnotationSaveProcessor,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private fabricAnnotationConverter: FabricAnnotationConverter,
    private linkedViewService: LinkedViewService,
    private objectFactory: ObjectFactory,
    sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade
  ) {
    super(sharedGraphicalTakeoffFacade);
  }

  private activeDrawing = this.drawingsApi.selectedDrawing;
  private selectedEstimateId = this.estimatesApi.selectedEstimateId;
  private selectedSubJob = this.estimatesApi.selectedSubJob;

  protected getDefaultOptions() {
    return {
      groupId: '',
      groupType: AnnotationGroupType.linkedView,
      ordinal: 0,
      counted: true,
      decorationText: null,
      takeoffId: null,
      pointText: null,
    };
  }

  onMouseUp(event) {
    if (event.e.button !== 0) {
      return;
    }
    const tool = this.sharedGraphicalTakeoffFacade.canvasTool() as LinkedViewAnnotationTool;

    if (!tool.paused) {
      this.addLink(event);
    } else {
      this.options = this.resetOptions();
    }
  }

  addLink(event) {
    this.options.ordinal = this.options.ordinal + 1;

    //Always create a new group id
    this.options.groupId = ObjectUtils.generateGuid();

    const pCoords = ActiveCanvas.canvas.getPointer(event.e);
    this.options.left = pCoords.x;
    this.options.top = pCoords.y;
    const linkedView = this.objectFactory.buildLinkedView(this.options);

    ActiveCanvas.canvas.add(linkedView);
    this.currentLinkAnnotations.push(linkedView);

    const viewport = ActiveCanvas.backgroundCanvas.getCanvasPanZoom();

    const group = this.fabricAnnotationConverter.toLinkedViewAnnotationGroup(linkedView);
    this.linkedViewService.linkAdded(group, {
      a: viewport.zoomValue,
      b: 0,
      c: 0,
      d: viewport.zoomValue,
      tx: viewport.absolutePanX,
      ty: viewport.absolutePanY,
    });

    ActiveCanvas.canvas.requestRenderAll();
  }

  resetOptions() {
    return super.resetOptions();
  }

  isActive(): boolean {
    return super.isActive() && this.sharedGraphicalTakeoffFacade.canvasTool()?.name === AnnotationGroupType.linkedView;
  }

  cancelRun(args: { isExternal?: boolean }): CancelRunData {
    this.currentLinkAnnotations.forEach((annotation) => {
      ObjectUtils.destroy(annotation);
    });

    this.canvas.requestRenderAll();
    this.resetToolState();
    this.resetLinkAnnotations();

    return { isExternal: args.isExternal };
  }

  endRun() {
    this.resetToolState();
    this.resetLinkAnnotations();
  }

  resetLinkAnnotations() {
    this.currentLinkAnnotations = [];
  }
}
