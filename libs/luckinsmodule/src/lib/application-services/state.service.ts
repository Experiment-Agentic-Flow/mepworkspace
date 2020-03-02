import { Observable } from 'rxjs';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';

export abstract class StateService {
  selectedEstimateId$: Observable<string>;
  summaryLuckinsPricedItems$: Observable<LuckinsItemPriceUpdate[]>;
}
