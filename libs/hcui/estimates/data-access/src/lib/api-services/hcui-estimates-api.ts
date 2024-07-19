import { Injectable, OnDestroy } from '@angular/core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { filter, map, Observable, takeWhile } from 'rxjs';
import { HcuiEstimatesFacade } from '../+state/estimates.facade';
import { getCurrencySymbol } from '@angular/common';

@Injectable({
  providedIn: 'root',
})
export class HcuiEstimatesApiService implements HcuiEstimatesApi, OnDestroy {
  alive = true;
  readonly estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  readonly currencySymbol$: Observable<string>;

  constructor(private hcuiEstimatesFacade: HcuiEstimatesFacade) {
    this.estimateWbsTreeList$ = this.hcuiEstimatesFacade.wbsTreeList$;
    this.currencySymbol$ = this.hcuiEstimatesFacade.currency$.pipe(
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
