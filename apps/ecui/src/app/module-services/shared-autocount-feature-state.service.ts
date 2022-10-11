import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/autocount/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedAutocountFeatureStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  activeDrawing$: Observable<Drawing>;
  allDrawings$: Observable<Drawing[]>;

  constructor(drawingsFacade: DrawingsFacade) {
    super();

    this.activeDrawing$ = drawingsFacade.selectedDrawing$;
    this.allDrawings$ = drawingsFacade.allDrawings$;
  }

  getWorkspacesByEstimateIdAndGroupTypes(estimateId: string, groupTypes: string[]) {
    throw new Error('Method not implemented.');
  }
}
