import { Observable } from 'rxjs';
import { FinalPricingPayloadModel } from 'libs/data-models/estimate-models/src/lib/models/closeout/finalPricing';

export abstract class StateService {
  abstract createLuckinsCustomer(name: string): Observable<string>;
  abstract createContractManagementDb(): Observable<boolean>;
  abstract getFinalPricing(estimateId): Observable<FinalPricingPayloadModel>
}
