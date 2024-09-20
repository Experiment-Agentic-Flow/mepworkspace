import { Injectable, OnDestroy } from '@angular/core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { filter, map, Observable, takeWhile } from 'rxjs';
import { HcuiEstimatesFacade } from '../+state/estimates.facade';
import { getCurrencySymbol } from '@angular/common';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';

@Injectable({
  providedIn: 'root',
})
export class HcuiEstimatesApiService implements HcuiEstimatesApi, OnDestroy {
  alive = true;
  readonly estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  readonly currencySymbol$: Observable<string>;
  readonly selectedEstimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  isOnManageEstimate$: Observable<boolean>;

  constructor(private hcuiEstimatesFacade: HcuiEstimatesFacade) {
    this.estimateWbsTreeList$ = this.hcuiEstimatesFacade.wbsTreeList$;
    this.isOnManageEstimate$ = this.hcuiEstimatesFacade.isOnManageEstimate$;
    this.currencySymbol$ = this.hcuiEstimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      filter((data) => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
    this.selectedEstimatePhysicalDrawings$ = this.hcuiEstimatesFacade.selectedEstimatePhysicalDrawings$;
  }

  setIsOnManageEstimate(isOnManageEstimate: boolean) {
    this.hcuiEstimatesFacade.setIsOnManageEstimate(isOnManageEstimate);
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
