import { Observable } from 'rxjs';
import { FinalPricingPayloadModel } from '@hcworkspace/hcui/closeout/data-access';

export abstract class StateService {
  abstract getFinalPricing(estimateId): Observable<FinalPricingPayloadModel>
}
