import { getCurrencySymbol } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CloseoutFacade, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, switchMap, take, takeWhile } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-estimate-closeout-sub-contractors',
  templateUrl: './estimate-closeout-sub-contractors.component.html',
  styleUrls: ['./estimate-closeout-sub-contractors.component.scss'],
  standalone: false
})
export class EstimateCloseoutSubContractorsComponent implements OnDestroy {
  currency$ = this.estimatesApi.currency$;
  currencySymbol$: Observable<string>;
  subGroups$ = this.closeoutFacade.subGroups$;
  subcontractorGroups: SubContractorGroup[];
  alive = true;

 constructor(
    private closeoutFacade: CloseoutFacade,
    private estimatesApi: EstimatesApi
  ) {
    this.estimatesApi.selectedEstimate$
      .pipe(
        takeUntilDestroyed(),
        filter(estimate => !!estimate && !!estimate.id),
        switchMap(estimate => {
          this.closeoutFacade.loadSubcontractors();
         
          return combineLatest([
            this.closeoutFacade.sub$,
            this.closeoutFacade.loadedSub$
          ]).pipe(
            filter(([sub, loaded]) =>
              loaded === true && !!sub && sub.estimateId === estimate.id
            ),
           
            take(1)
          );
        })
      )
      .subscribe(([sub]) => {
        this.subcontractorGroups = cloneDeep(sub.groups);
      });
  }

  ngOnDestroy(): void {
    this.alive = false;
    this.closeoutFacade.unloadSubcontractors();
  }
}
