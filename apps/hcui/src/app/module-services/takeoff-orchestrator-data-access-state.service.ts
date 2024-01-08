import { Injectable } from '@angular/core';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { WbsNodeExtended } from '@hcworkspace/hcui/wbs/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TakeoffOrchestratorDataAccessStateServiceInterface } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TakeoffOrchestratorDataAccessStateService extends TakeoffOrchestratorDataAccessStateServiceInterface {
  featureDevAutomaticFittingsPreview$: Observable<boolean>;
  selectedEstimateId$: Observable<string>;
  selectedDrawing$: Observable<Drawing>;
  currentAnnotation$: Observable<AnnotationGroup>;
  annotationGroups$: Observable<AnnotationGroup[]>;
  selectedNodesExtended$: Observable<WbsNodeExtended[]>;
  featureAutomaticFittings$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private estimateFacade: EstimatesFacade,
    private drawingFacade: DrawingsFacade,
    private annotationsFacade: AnnotationsFacade,
    private wbsFacade: WbsFacade
  ) {
    super();

    this.featureDevAutomaticFittingsPreview$ = this.licenseFacade.featureDevAutomaticFittingsPreview$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.selectedDrawing$ = this.drawingFacade.selectedDrawing$;
    this.currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
    this.annotationGroups$ = this.annotationsFacade.annotationGroups$;
    this.selectedNodesExtended$ = this.wbsFacade.selectedNodesExtended$;
    this.featureAutomaticFittings$ = this.licenseFacade.featureAutomaticFittings$;
  }
}
