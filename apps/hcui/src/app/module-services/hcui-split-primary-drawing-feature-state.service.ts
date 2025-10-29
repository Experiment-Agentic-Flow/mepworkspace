import { Injectable } from '@angular/core';
import { PrimaryDrawingStateService } from '@hcworkspace/hcui/takeoff/split-window/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { AnnotationGroup } from '@hcworkspace/shared/estimating/annotations/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitPrimaryDrawingFeatureStateService extends PrimaryDrawingStateService {
  selectedDrawing$: Observable<Drawing>;
  selectedEstimateId$: Observable<string>;
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;

  constructor(
    private drawingsFacade: DrawingsFacade,
    private estimatesFacade: EstimatesFacade,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade
  ) {
    super();

    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
    this.selectedDrawing$ = this.drawingsFacade.selectedDrawing$;
  }
}
