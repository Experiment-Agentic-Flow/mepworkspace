import { Injectable } from '@angular/core';
import { PrimaryDrawingStateService } from '@hcworkspace/hcui/split-primary-drawing/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable, map, } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitPrimaryDrawingFeatureStateService extends PrimaryDrawingStateService {
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;
  selectedEstimateId$: Observable<string>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;

  constructor(private licenseFacade: LicenseFacade, private annotationsFacade: AnnotationsFacade,  private estimatesFacade: EstimatesFacade, private takeoffOrchestratorFacade: TakeoffOrchestratorFacade) {
    super();
    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroups$.pipe(
      map((selectedAnnotationGroups) => (selectedAnnotationGroups.length > 0 ? selectedAnnotationGroups[0] : undefined))
    );
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
  }
}
