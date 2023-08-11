import { Injectable } from '@angular/core';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/feature';
import { Observable } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationGroupSaveObject } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFeatureStateService extends StateService {
  currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
  currentAnnotationQuantities$ = this.annotationsFacade.currentAnnotationQuantities$;
  selectedEstimateId$: Observable<string> = this.estimatesFacade.selectedEstimateId$;
  activeDrawingId$: Observable<string> = this.drawingsFacade.selectedId$;
  userId$: Observable<string>;
  isAnnotationGroupDeleted$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupDeleted$;
  isAnnotationGroupDeletionFailed$: Observable<boolean> = this.annotationsFacade.isAnnotationGroupError$;

  createAnnotationGroup = (payload: any) => this.annotationsFacade.createAnnotationGroup(payload);
  resetCurrentTakeoff = () => this.annotationsFacade.resetCurrentTakeoff();
  loadAnnotationsForDrawing = (drawingId: string) => this.annotationsFacade.loadAnnotationsForDrawing(drawingId);

  constructor(
    private annotationsFacade: AnnotationsFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;
  }

  saveAnnotationGroups(annotationGroups: AnnotationGroupSaveObject[]) {
    this.annotationsFacade.saveAnnotationGroups(annotationGroups);
  }

  deleteAnnotationGroupByQuantityTakeoffId(quantityTakeoffId: string) {
    this.annotationsFacade.deleteAnnotationGroupByEstimateLineItemId(quantityTakeoffId);
  }
}
