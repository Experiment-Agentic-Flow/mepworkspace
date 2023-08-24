import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/favorite-lists/feature';

import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { RegionIndustries } from '@hcworkspace/shared/estimating/utilities/regions-industries';

@Injectable({ providedIn: 'root' })
export class FavoriteListsFeatureStateService extends StateService {
  applicationSettings$: Observable<ApplicationSettings>;
  supportedRegionIndustries: RegionIndustries[];
  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade,
  ) {
    super();

    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
    this.supportedRegionIndustries = environment.favoritesRegionsIndustries;
  }
}
