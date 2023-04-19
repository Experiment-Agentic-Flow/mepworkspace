import { Injectable } from '@angular/core';
import { AutomaticFittingsFacade } from '@hcworkspace/hcui/takeoff/automatic-fittings/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ActiveTakeoff } from '@hcworkspace/hcui/takeoff/shared/model';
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
  featureDevRefactorTakeoff$: Observable<boolean>;
  selectedEstimateId$: Observable<string>;
  selectedDrawing$: Observable<Drawing>;
  currentAnnotation$: Observable<AnnotationGroup>;
  activeTakeoff$:  Observable<ActiveTakeoff>;
  isFittingGenerationEnabled$: Observable<boolean>;
  selectedNodesExtended$: Observable<WbsNodeExtended[]>;

  constructor(
    private licenseFacade: LicenseFacade,
    private estimateFacade: EstimatesFacade,
    private drawingFacade: DrawingsFacade,
    private annotationsFacade: AnnotationsFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private automaticFittingsFacade: AutomaticFittingsFacade,
    private wbsFacade: WbsFacade   
    ) {
    super();

    this.featureDevRefactorTakeoff$ = this.licenseFacade.featureDevRefactorTakeoff$;
    this.selectedEstimateId$ = this.estimateFacade.selectedEstimateId$;
    this.selectedDrawing$ = this.drawingFacade.selectedDrawing$;
    this.currentAnnotation$ = this.annotationsFacade.currentAnnotation$;
    this.activeTakeoff$ = this.sharedTakeoffFacade.activeTakeoff$;
    this.isFittingGenerationEnabled$ = this.automaticFittingsFacade.isFittingGenerationEnabled$;
    this.selectedNodesExtended$ = this.wbsFacade.selectedNodesExtended$;
  }
}
