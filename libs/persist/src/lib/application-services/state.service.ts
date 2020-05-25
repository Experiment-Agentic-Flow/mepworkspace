import { Observable } from 'rxjs';
import { FinalPricingPayloadModel } from 'libs/data-models/estimate-models/src/lib/models/closeout/finalPricing';

export abstract class StateService {
  abstract getFinalPricing(estimateId): Observable<FinalPricingPayloadModel>
}
