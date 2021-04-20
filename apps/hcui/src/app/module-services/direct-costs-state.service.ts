import { getCurrencySymbol } from '@angular/common';
import { Injectable, OnDestroy } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/direct-costs/feature';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Observable } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class DirectCostsStateService extends StateService implements OnDestroy {
  alive = true;
  accessToken$: Observable<string>;
  currencySymbol$: Observable<string>;

  constructor(private estimatesFacade: EstimatesFacade, private mepAuthenticateFacade: MepAuthenticateFacade) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      filter((data) => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
