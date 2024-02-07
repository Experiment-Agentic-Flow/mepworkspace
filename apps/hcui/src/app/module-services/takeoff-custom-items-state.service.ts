import { getCurrencySymbol } from '@angular/common';
import { Injectable, OnDestroy } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/hcui/takeoff/custom-items/feature';
import { Observable, Subject } from 'rxjs';
import { filter, map, takeUntil } from 'rxjs/operators';
import { ContentViewTypeService } from '../services/content-view-type.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TakeoffOrchestratorFacade } from '@hcworkspace/takeoff/orchestrator/data-access';

@Injectable({ providedIn: 'root' })
export class TakeoffCustomItemsStateService extends StateService implements OnDestroy {
  currencySymbol$: Observable<string>;
  contentViewType$: Observable<ContentViewType>;
  userId$: Observable<string>;
  selectedEstimateId$: Observable<string>;
  featureDevEditAssemblyAfterTO$: Observable<boolean>;
  private unsubscribe$ = new Subject<void>();
  isDeleteTakeoffSuccessfully$: Observable<boolean>;
  deleteErrorInformation$: Observable<{ errorMessage?: string }>;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private contentViewTypeService: ContentViewTypeService,
    private takeoffOrchestratorFacade: TakeoffOrchestratorFacade,
  ) {
    super();

    this.currencySymbol$ = this.estimatesFacade.currency$.pipe(
      takeUntil(this.unsubscribe$),
      filter((data) => !!data),
      map((data) => {
        return getCurrencySymbol(data.toString(), 'narrow');
      })
    );

    this.contentViewType$ = this.contentViewTypeService.viewType$;
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.selectedEstimateId$ = this.estimatesFacade.selectedEstimateId$;
    this.featureDevEditAssemblyAfterTO$ = this.licenseFacade.featureDevEditAssemblyAfterTO$;
    this.isDeleteTakeoffSuccessfully$ = this.takeoffOrchestratorFacade.isDeleteTakeoffSuccessfully$;
    this.deleteErrorInformation$ = this.takeoffOrchestratorFacade.deleteErrorInformation$;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
