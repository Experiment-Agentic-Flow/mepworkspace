import { Observable } from 'rxjs';
import { FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';

export abstract class StateService {
  abstract createLuckinsCustomer(name: string): Observable<string>;
  abstract createContractManagementDb(): Observable<boolean>;
  abstract getFinalPricing(estimateId): Observable<FinalPricingPayloadModel>
}
