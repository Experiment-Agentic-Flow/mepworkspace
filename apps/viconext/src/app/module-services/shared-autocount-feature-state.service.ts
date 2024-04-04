import { Injectable } from '@angular/core';
import { AnnotationsService } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Annotation } from '@hcworkspace/shared/estimating/annotations/model';
import { StateService } from '@hcworkspace/shared/estimating/autocount/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable, of } from 'rxjs';
import { MockService } from '../services/mock.service';

@Injectable({
  providedIn: 'root',
})
export class SharedAutocountFeatureStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  activeDrawing$: Observable<Drawing>;
  allDrawings$: Observable<Drawing[]>;
  allWorkspacesByEstimateId$: Observable<Annotation[]>;

  constructor(
    private annotationsService: AnnotationsService,
    private mockService: MockService,
  ) {
    super();

    this.activeDrawing$ = of(this.mockService.loadDrawings()[0]);
    this.allDrawings$ = of(this.mockService.loadDrawings());
    this.selectedEstimateId$ = of(this.mockService.selectEstimate().id);
  }

  getWorkspacesByEstimateId(estimateId: string) {
    return this.annotationsService.getWorkspacesByEstimateId(estimateId);
  }
}
