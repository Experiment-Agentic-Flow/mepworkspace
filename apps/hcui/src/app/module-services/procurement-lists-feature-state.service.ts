import { Injectable, OnDestroy } from '@angular/core';

import { Observable } from 'rxjs';

import { StateService } from '@hcworkspace/hcui/procurement-lists/feature';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { map, takeWhile } from 'rxjs/operators';
import { getCurrencySymbol } from '@angular/common';
import { ContentViewTypeService } from '../services/content-view-type.service';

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
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.contentViewType$ = this.contentViewTypeService.viewType$;
    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
