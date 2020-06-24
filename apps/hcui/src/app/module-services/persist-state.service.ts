import { LuckinsSearchService } from '@hcworkspace/luckinsmodule';
import { StateService } from '@hcworkspace/persist';
import { CloseoutService } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';
import { FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';

@Injectable({
  providedIn: 'root'
})
export class PersistStateService extends StateService {
  constructor(private luckinsService: LuckinsSearchService, private closeoutService: CloseoutService) {
    super();
  }
  createLuckinsCustomer(name: string): Observable<string> {
    return this.luckinsService.createCustomer(name);
  }

  createContractManagementDb(): Observable<boolean> {
    return this.luckinsService.createContractManagementDb();
  }

  getFinalPricing(estimateId: any): Observable<FinalPricingPayloadModel> {
    return this.closeoutService.getFinalPricing(estimateId);
  }
}
