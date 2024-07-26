import { Injectable } from '@angular/core';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TakeoffOrchestratorDataAccessStateService extends TakeoffOrchestratorDataAccessStateServiceInterface {
  selectedEstimateId$: Observable<string>;
  selectedDrawing$: Observable<Drawing>;
  currentAnnotation$: Observable<AnnotationGroup>;
  selectedNodesExtended$: Observable<WbsNodeExtended[]>;
  featureAutomaticFittings$: Observable<boolean>;
  annotationGroups$: Observable<AnnotationGroup[]>;

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private estimateFacade: EstimatesFacade,
    private drawingFacade: DrawingsFacade,
    private annotationsFacade: AnnotationsFacade,
    private wbsFacade: WbsFacade
  ) {
    super();
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.selectedDrawing$ = this.drawingFacade.selectedDrawing$;
    this.currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
    this.selectedNodesExtended$ = this.wbsFacade.selectedNodesExtended$;
    this.featureAutomaticFittings$ = this.featureFlagsApi.featureAutomaticFittings$;
    this.annotationGroups$ = this.annotationsFacade.annotationGroups$;
  }
}
