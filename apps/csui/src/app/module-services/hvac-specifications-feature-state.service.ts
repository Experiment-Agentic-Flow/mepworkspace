import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/hvac/specifications/feature';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, Subject } from 'rxjs';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { takeUntil } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFeatureStateService extends StateService {
  customer$: Observable<Customer>;
  applicationSettings$: Observable<ApplicationSettings>;
  readonly applicationId$: Observable<string>;
  applicationName: string;
  // license$: Observable<any>;
  // userId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;
  featureShowSiteUnderConstruction$: Observable<boolean>;
  showSiteUnderConstruction: boolean;
  unsubscribe$ = new Subject();
  
  constructor(
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
    //,    protected stateService: StateService
  ) {
    super();

    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$; // TODO Might be needed for the region (for showing the currency)
    this.featureShowSiteUnderConstruction$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((showSiteUnderConstruction: boolean) => {
      this.showSiteUnderConstruction = showSiteUnderConstruction;
    });
  }
}
