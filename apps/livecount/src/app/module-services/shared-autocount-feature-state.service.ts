import { Injectable } from '@angular/core';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation } from '@hcworkspace/shared/estimating/annotations/model';
import { StateService } from '@hcworkspace/shared/estimating/autocount/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedAutocountFeatureStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  activeDrawing$: Observable<Drawing>;
  allActiveDrawings$: Observable<Drawing[]>;
  allWorkspacesByEstimateId$: Observable<Annotation[]>;

  constructor(
    drawingsFacade: DrawingsFacade,
    estimatesFacade: EstimatesFacade,
    private annotationsService: AnnotationsService,
    private licenseFacade: LicenseFacade,
  ) {
    super();

    this.activeDrawing$ = drawingsFacade.selectedDrawing$;
    this.allActiveDrawings$ = drawingsFacade.allActiveDrawings$;
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
  }

  getWorkspacesByEstimateId(estimateId: string) {
    return this.annotationsService.getWorkspacesByEstimateId(estimateId);
  }
}
