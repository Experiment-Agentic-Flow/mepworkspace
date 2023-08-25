import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/favorite-lists/feature';

import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class FavoriteListsFeatureStateService extends StateService {
  applicationSettings$: Observable<ApplicationSettings>;
  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade,
  ) {
    super();

    this.applicationSettings$ = this.applicationSettingsFacade.applicationSettings$;
  }
}
