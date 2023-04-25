import { getCurrencySymbol } from '@angular/common';
import { Injectable, OnDestroy } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
import { ContentViewTypeService } from '../services/content-view-type.service';

@Injectable({ providedIn: 'root' })
export class TakeoffCustomItemsStateService extends StateService implements OnDestroy {
  alive = true;

  currencySymbol$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  userId$: Observable<string>;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private contentViewTypeService: ContentViewTypeService
  ) {
    super();

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeWhile(() => this.alive),
      filter((data) => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.contentViewType$ = this.contentViewTypeService.viewType$;
    this.userId$ = this.mepAuthenticateFacade.userId$;
  }
  ngOnDestroy() {
    this.alive = false;
  }
}
