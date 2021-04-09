import { Injectable, OnDestroy } from '@angular/core';

import { Observable, of } from 'rxjs';

import { StateService } from '@hcworkspace/hcui/procurement-lists/feature';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { filter, map, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { Currency } from '@hcworkspace/utils-common';

@Injectable({ providedIn: 'root' })
export class ProcurementListsFeatureStateService extends StateService implements OnDestroy  {
  accessToken$: Observable<string>;
  currencySymbol$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  alive = true;


  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private estimatesFacade: EstimatesFacade,
    private contentViewTypeService: ContentViewTypeService,
  ) {
    super();

    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.selectedEstimateId$ = of('75db3ee2-c57b-456f-850a-8d92f4f20d2f');
    this.contentViewType$ = this.contentViewTypeService.viewType$;
    this.currencySymbol$ = of(Currency.GBP).pipe(
      takeWhile(() => this.alive),
      filter(data => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
