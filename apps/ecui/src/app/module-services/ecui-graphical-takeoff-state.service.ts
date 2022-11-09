import { Injectable } from '@angular/core';
import { EstimateItemsFacade, EstimatesFacade, MEPEstimateDto } from '@hcworkspace/ecui/shared/estimates/data-access';
import { EstimateItem } from '@hcworkspace/ecui/shared/estimates/feature';
import { StateService } from '@hcworkspace/ecui/graphical-takeoff/feature';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class EcuiGraphicalTakeoffStateService extends StateService {
  cancelCurrentTakeoff = () => this.annotationsFacade.cancelTakeoff();
  selectedEstimateItem$: Observable<EstimateItem>;
  emptyEstimateItemSelected$ : Observable<boolean>;
  selectedEstimate$: Observable<MEPEstimateDto>;
  
  constructor(private annotationsFacade: AnnotationsFacade, private estimateItemFacade: EstimateItemsFacade, private estimatesFacade: EstimatesFacade) {
    super();
    this.selectedEstimateItem$ = this.estimateItemFacade.selectedEstimateItem$;
    this.emptyEstimateItemSelected$ = this.estimateItemFacade.emptyEstimateItemSelected$;
    this.selectedEstimate$ = this.estimatesFacade.seletedEstimate$;
  }
}
