import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/autocount/feature';
import { Drawing, DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedAutocountFeatureStateService extends StateService {
  activeDrawing$: Observable<Drawing>;
  allDrawings$: Observable<Drawing[]>;

  constructor(drawingsFacade: DrawingsFacade) {
    super();

    this.activeDrawing$ = drawingsFacade.selectedDrawing$;
    this.allDrawings$ = drawingsFacade.allDrawings$;
  }
}
