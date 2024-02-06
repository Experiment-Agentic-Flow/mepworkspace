import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/item-library/feature';
import { Observable, map } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ItemLibraryFeatureStateService extends StateService {
  region$: Observable<Region>;

  constructor(private applicationSettingsFacade: ApplicationSettingsFacade) {
    super();

    this.region$ = this.applicationSettingsFacade.applicationSettings$.pipe(map((settings) => settings.region));
  }
}
