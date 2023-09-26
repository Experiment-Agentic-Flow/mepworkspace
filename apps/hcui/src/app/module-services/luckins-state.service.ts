import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService, LuckinsItemPriceUpdate } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';

@Injectable({ providedIn: 'root' })
export class LuckinsStateService extends StateService {
  selectedEstimateId$: Observable<string>;
  summaryLuckinsPricedItems$: Observable<LuckinsItemPriceUpdate[]>;

  constructor(estimatesFacade: EstimatesFacade) {
    super();
    this.selectedEstimateId$ = estimatesFacade.selectedEstimateId$;

    //We remove this line on https://jira.trimble.tools/browse/HON-23614
    this.summaryLuckinsPricedItems$ = of([]);
  }
}
