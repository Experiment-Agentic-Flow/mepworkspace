import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService, LuckinsItemPriceUpdate } from '@hcworkspace/luckinsmodule';
import { EstimatesFacade } from '@hcworkspace/persist';
import { SummaryFacade } from '@hcworkspace/summary';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class LuckinsStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  summaryPricedItems$: Observable<LuckinsItemPriceUpdate[]>;

  constructor(estimatesFacade: EstimatesFacade, summaryFacade: SummaryFacade) {
    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.summaryPricedItems$ = summaryFacade.pricedItems$.pipe(
      map(pricedItems => pricedItems.map(item => <any>{ tsiItemCode: item.fittingId, price: item.price }))
    );
  }
}
