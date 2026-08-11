import { cloneDeep } from 'lodash';
import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CloseoutFacade, SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Observable } from 'rxjs';
import { getCurrencySymbol } from '@angular/common';
import { map, take } from 'rxjs/operators';

@Component({
  selector: 'mep-estimate-closeout-sub-contractors',
  templateUrl: './estimate-closeout-sub-contractors.component.html',
  styleUrls: ['./estimate-closeout-sub-contractors.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EstimateCloseoutSubContractorsComponent implements OnInit, OnDestroy {
  private closeoutFacade = inject(CloseoutFacade);
  private estimatesApi = inject(EstimatesApi);

  currency$ = this.estimatesApi.currency$;
  currencySymbol$: Observable<string>;
  subcontractorGroups: SubContractorGroup[];

  constructor() {
    this.closeoutFacade.sub$.pipe(takeUntilDestroyed()).subscribe((sub: any) => {
      if (sub && sub.groups) {
        this.subcontractorGroups = cloneDeep(sub.groups);
      }
    });
  }

  ngOnInit(): void {
    this.currencySymbol$ = this.currency$.pipe(
      take(1),
      map((data) => getCurrencySymbol(data.toString(), 'narrow'))
    );
  }

  ngOnDestroy(): void {
    this.closeoutFacade.unloadSubcontractors();
  }
}
