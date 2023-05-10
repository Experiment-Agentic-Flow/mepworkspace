import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/autocount/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class SharedAutocountFeatureStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  activeDrawing$: Observable<Drawing>;
  allDrawings$: Observable<Drawing[]>;
  isIndustrySelectionEnabled$: Observable<boolean>;

  constructor(
    drawingsFacade: DrawingsFacade,
    estimatesFacade: EstimatesFacade,
    private annotationsService: AnnotationsService,
    private licenseFacade: LicenseFacade
  ) {
    super();

    this.activeDrawing$ = drawingsFacade.selectedDrawing$;
    this.allDrawings$ = drawingsFacade.allDrawings$;
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.isIndustrySelectionEnabled$ = this.licenseFacade.featureDevDiffLevelsStyles$;
  }

  getWorkspacesByEstimateId(estimateId: string) {
    return this.annotationsService.getWorkspacesByEstimateId(estimateId);
  }
}
