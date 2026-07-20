import { Injectable, OnDestroy, Signal } from '@angular/core';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { filter, map, Observable, takeWhile } from 'rxjs';
import { HcuiEstimatesFacade } from '../+state/estimates.facade';
import { getCurrencySymbol } from '@angular/common';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';

@Injectable({
  providedIn: 'root',
})
export class HcuiEstimatesApiService implements HcuiEstimatesApi, OnDestroy {
  alive = true;
  readonly estimateWbsTreeList$: Observable<WorkBreakdownTree[]>;
  readonly currencySymbol$: Observable<string>;
  readonly selectedEstimatePhysicalDrawings$: Observable<PhysicalDrawing[]>;
  readonly selectedEstimatePhysicalDrawings: Signal<PhysicalDrawing[]>;
  readonly estimateWbsTreeList = this.hcuiEstimatesFacade.wbsTreeList;
  readonly estimatesForProjectStatus$: Observable<HcuiProjectStatus>;

  constructor(private hcuiEstimatesFacade: HcuiEstimatesFacade) {
    this.estimateWbsTreeList$ = this.hcuiEstimatesFacade.wbsTreeList$;
    this.currencySymbol$ = this.hcuiEstimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      filter((data) => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
    this.selectedEstimatePhysicalDrawings$ = this.hcuiEstimatesFacade.selectedEstimatePhysicalDrawings$;
    this.selectedEstimatePhysicalDrawings = this.hcuiEstimatesFacade.selectedEstimatePhysicalDrawings;
    this.estimatesForProjectStatus$ = this.hcuiEstimatesFacade.estimatesForProjectStatus$;
  }
  getEstimateWbsTreeByName(treeName: string): WorkBreakdownTree | null {
    this.hcuiEstimatesFacade.wbsTreeList();
    return this.hcuiEstimatesFacade.wbsTreeList().find((tree) => tree.name === treeName);
  }

  clearSelectedEstimate() {
    this.hcuiEstimatesFacade.clearSelectedEstimate();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
