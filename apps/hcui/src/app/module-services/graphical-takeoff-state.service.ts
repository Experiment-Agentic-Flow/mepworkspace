import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { StateService } from '@hcworkspace/hcui/graphical-takeoff/feature';
import { PhysicalDrawing } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class GraphicalTakeoffStateService extends StateService {
  physicalDrawings$: Observable<PhysicalDrawing[]>;
  selectedEstimateId$: Observable<string>;
  selectedPhysicalDrawingId$: Observable<string>;

  constructor(
    private estimatesFacade: EstimatesFacade
  ) {
    super();
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  }

}
