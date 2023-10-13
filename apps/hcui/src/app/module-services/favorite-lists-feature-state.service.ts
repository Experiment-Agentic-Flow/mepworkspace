import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/favorite-lists/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FavoriteListsFeatureStateService extends StateService {
  applicationSettings$: Observable<ApplicationSettings>;
  hvacFeatureEnabled$: Observable<boolean>;
  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private licenseFacade: LicenseFacade,
  ) {
    super();

    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.hvacFeatureEnabled$ = this.licenseFacade.featureHvacIndustry$;
  }
}
