import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/luckinsmodule';
import { EstimatesFacade } from '@hcworkspace/persist';
import { SummaryFacade, PricedItem } from '@hcworkspace/summary';
import { map } from 'rxjs/operators';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LuckinsItemPriceUpdate } from '@hcworkspace/shared/content-providers/luckins/data-access';

@Injectable({ providedIn: 'root' })
export class LuckinsStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  summaryLuckinsPricedItems$: Observable<LuckinsItemPriceUpdate[]>;

  constructor(estimatesFacade: EstimatesFacade, summaryFacade: SummaryFacade) {
    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;
    this.summaryLuckinsPricedItems$ = summaryFacade.pricedItems$.pipe(
      map(pricedItems => {
        //map into a new array only items with luckins catalog
        const result = pricedItems
          .filter((item: PricedItem) => item.catalog === Catalog.Luckins)
          .map(item => <any>{ tsiItemCode: item.fittingId, price: item.price });

        //map that into a list with distinct values (if the same item was added two times in take-off,
        //summaryFacade.pricedItems keeps them in two objects)
        return result.filter(function(item, index) {
          const duplicateItem = result.find(t => t.tsiItemCode === item.tsiItemCode);
          return result.indexOf(duplicateItem) === index;
        });
      })
    );
  }
}
