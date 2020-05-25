import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { StateService, CloseoutService } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { FinalPricingPayloadModel } from 'libs/data-models/estimate-models/src/lib/models/closeout/finalPricing';

@Injectable({
  providedIn: 'root'
})
export class PersistStateService extends StateService {
  constructor(private closeoutService: CloseoutService) {
    super();
  }
  getFinalPricing(estimateId: any): Observable<FinalPricingPayloadModel> {
    return this.closeoutService.getFinalPricing(estimateId);
  }
}
