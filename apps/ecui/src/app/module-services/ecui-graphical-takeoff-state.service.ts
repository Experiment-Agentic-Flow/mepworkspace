import { Injectable } from '@angular/core';
import { EstimateItemsFacade } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EcuiGraphicalTakeoffStateService extends StateService {
  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  selectEstimateItem = (estimateItem: EstimateItem) => this.estimateItemFacade.selectEstimateItem(estimateItem);
  selectedEstimateItem$: Observable<EstimateItem>;

  constructor(private annotationsFacade: AnnotationsFacade, private estimateItemFacade: EstimateItemsFacade) {
    super();
    this.selectedEstimateItem$ = this.estimateItemFacade.selectedEstimateItem$;
  }
}
