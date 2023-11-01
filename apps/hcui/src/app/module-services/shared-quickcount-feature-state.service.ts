import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/automate-takeoff/feature';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedQuickcountFeatureStateService extends StateService {
  activeDrawing$: Observable<Drawing>;

  constructor(drawingsFacade: DrawingsFacade) {
    super();

    this.activeDrawing$ = drawingsFacade.selectedDrawing$;
  }
}
