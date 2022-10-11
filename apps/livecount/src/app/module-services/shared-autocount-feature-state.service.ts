import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/autocount/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Annotation } from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';

@Injectable({
  providedIn: 'root',
})
export class SharedAutocountFeatureStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  activeDrawing$: Observable<Drawing>;
  allDrawings$: Observable<Drawing[]>;
  allWorkspacesByEstimateId$: Observable<Annotation[]>

  constructor(
    drawingsFacade: DrawingsFacade,
    estimatesFacade: EstimatesFacade,
    private annotationsService: AnnotationsService
  ) {
    super();

    this.activeDrawing$ = drawingsFacade.selectedDrawing$;
    this.allDrawings$ = drawingsFacade.allDrawings$;
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
  }

  getWorkspacesByEstimateIdAndGroupTypes(estimateId: string, groupTypes: string[]): Observable<Annotation[]> {
    const workspaces = ['polygonWorkspace', 'rectangleWorkspace'];

    return this.annotationsService.getAnnotationsByEstimateIdAndGroupTypes(
      estimateId,
      groupTypes
    ) as Observable<Annotation[]>;
  }
}
