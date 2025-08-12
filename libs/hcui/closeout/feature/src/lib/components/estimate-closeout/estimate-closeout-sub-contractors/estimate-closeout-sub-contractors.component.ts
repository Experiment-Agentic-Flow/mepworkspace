import { cloneDeep } from 'lodash';
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CloseoutFacade, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Observable } from 'rxjs';
import { getCurrencySymbol } from '@angular/common';
import { map, take } from 'rxjs/operators';

@Component({
  selector: 'mep-estimate-closeout-sub-contractors',
  templateUrl: './estimate-closeout-sub-contractors.component.html',
  styleUrls: ['./estimate-closeout-sub-contractors.component.scss'],
  standalone: false,
})
export class EstimateCloseoutSubContractorsComponent implements OnInit, OnDestroy {
  private closeoutFacade = inject(CloseoutFacade);
  private estimatesApi = inject(EstimatesApi);

  currency$ = this.estimatesApi.currency$;
  currencySymbol$: Observable<string>;
  subGroups$ = this.closeoutFacade.subGroups$;
  subcontractorGroups: SubContractorGroup[];
  
  ngOnInit(): void {
    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => getCurrencySymbol(data.toString(), 'narrow'))
    );

    this.closeoutFacade.sub$.subscribe((sub) => {
      if (sub && sub.groups) {
        this.subcontractorGroups = cloneDeep(sub.groups);
      }
    });
  }

  ngOnDestroy(): void {
    this.closeoutFacade.unloadSubcontractors();
  }
}
