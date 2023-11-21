import { getCurrencySymbol } from '@angular/common';
import { Injectable, OnDestroy } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/hcui/takeoff/estimate-assemblies/feature';
import { Observable, Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TakeoffEstimateAssembliesStateService extends StateService implements OnDestroy {
  userId$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  private unsubscribe$ = new Subject();

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
  ) {
    super();

    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
