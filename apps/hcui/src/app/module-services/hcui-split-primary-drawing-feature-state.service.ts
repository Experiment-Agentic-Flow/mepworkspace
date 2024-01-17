import { Injectable } from '@angular/core';
import { PrimaryDrawingStateService } from '@hcworkspace/hcui/split-primary-drawing/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, map } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitPrimaryDrawingFeatureStateService extends PrimaryDrawingStateService {
  selectedAnnotationGroup$: Observable<AnnotationGroup>;
  isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;
  featureAutomaticFittings$: Observable<boolean>;
  currentAnnotation$: Observable<AnnotationGroup>;
  currentAnnotationLinkedQty$: Observable<Quantities>;

  constructor(
    private licenseFacade: LicenseFacade,
    private annotationsFacade: AnnotationsFacade,
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade
  ) {
    super();
    this.selectedAnnotationGroup$ = this.annotationsFacade.selectedAnnotationGroups$.pipe(
      map((selectedAnnotationGroups) => (selectedAnnotationGroups.length > 0 ? selectedAnnotationGroups[0] : undefined))
    );
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
    this.featureAutomaticFittings$ = this.licenseFacade.featureAutomaticFittings$;
    this.currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
    this.currentAnnotationLinkedQty$ = this.annotationsFacade.currentAnnotationLinkedQty$;
  }
}
