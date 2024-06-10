import { Injectable } from '@angular/core';
import { PrimaryDrawingStateService } from '@hcworkspace/hcui/takeoff/split-window/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable, map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitPrimaryDrawingFeatureStateService extends PrimaryDrawingStateService {

  createTakeoffHubConnection(estimateId: string, userId: string) {
    this.takeoffOrchestratorFacade.createTakeoffHubConnection(estimateId, userId);
  }
  disconnectTakeoffHub(estimateId: string, userId: string) {
    this.takeoffOrchestratorFacade.disconnectTakeoffHub(estimateId, userId);
  }

  userId$: Observable<string>;
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  currentAnnotation$: Observable<AnnotationGroup>;
  currentAnnotationLinkedQty$: Observable<Quantities>;

  constructor(
    private licenseFacade: LicenseFacade,
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
  ) {
    super();
    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroups$.pipe(
      map((selectedAnnotationGroups) => (selectedAnnotationGroups.length > 0 ? selectedAnnotationGroups[0] : undefined))
    );
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
    this.currentAnnotationLinkedQty$ = this.annotationsFacade.currentAnnotationLinkedQty$;    
    this.userId$ = this.mepAuthenticateFacade.userId$; 
  }
}
