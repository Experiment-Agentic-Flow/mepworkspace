import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings, Region } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/hvac/specifications/feature';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class HvacSpecificationsFeatureStateService extends StateService {
  customer$: Observable<Customer>;
  applicationSettings$: Observable<ApplicationSettings>;
  region$: Observable<Region>;
  readonly applicationId$: Observable<string>;
  applicationName: string;
  featureShowSiteUnderConstruction$: Observable<boolean>;

  constructor(
    private customerFacade: CustomerFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();

    this.customer$ = this.customerFacade.customer$;
    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$; // TODO Might be needed for the region (for showing the currency)
    this.region$ = this.applicationSettingsFacade.region$;
    this.featureShowSiteUnderConstruction$ = this.licenseFacade.featureFlagData$
      .pipe(map((data) => data.CSUI_ShowSiteUnderConstruction || environment.features.showSiteUnderConstruction));
  }
}

