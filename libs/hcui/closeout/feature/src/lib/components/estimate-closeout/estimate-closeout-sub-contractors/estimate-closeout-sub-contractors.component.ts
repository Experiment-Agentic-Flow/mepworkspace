import { getCurrencySymbol } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CloseoutFacade, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, take, takeWhile } from 'rxjs/operators';
import { cloneDeep } from 'lodash';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-estimate-closeout-sub-contractors',
  templateUrl: './estimate-closeout-sub-contractors.component.html',
  styleUrls: ['./estimate-closeout-sub-contractors.component.scss'],
  standalone: false
})
export class EstimateCloseoutSubContractorsComponent implements OnInit, OnDestroy {
  currency$ = this.estimatesApi.currency$;
  currencySymbol$: Observable<string>;
  subGroups$ = this.closeoutFacade.subGroups$;
  subcontractorGroups: SubContractorGroup[];
  alive = true;

  constructor(
    private estimatesApi: EstimatesApi,
    private closeoutFacade: CloseoutFacade
  ) {}

  ngOnInit(): void {
    this.closeoutFacade.loadSubcontractors();

    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    combineLatest([this.closeoutFacade.subGroups$, this.closeoutFacade.loadedSub$])
      .pipe(
        takeWhile(() => this.alive),
        filter(([subcontractors, loadedSubcontractors]) => loadedSubcontractors === true)
      )
      .subscribe(([subcontractors, loadedSubcontractors]) => {
        this.subcontractorGroups = cloneDeep(subcontractors);
      });
  }

  ngOnDestroy(): void {
    this.alive = false;
    this.closeoutFacade.unloadSubcontractors();
  }
}
