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
      map(pricedItems => {
        //map that into a list with distinct values (if the same item was added two times in take-off,
        //summaryFacade.pricedItems keeps them in two objects)
        const result = pricedItems.map(item => <any>{ tsiItemCode: item.fittingId, price: item.price });
        return result.filter(function(item, index) {
          const duplicateItem = result.find(t => t.tsiItemCode === item.tsiItemCode);
          return result.indexOf(duplicateItem) === index;
        });
      })
    );
  }
}
