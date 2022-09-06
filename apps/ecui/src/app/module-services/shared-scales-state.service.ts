import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/scales/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { pluck } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedScalesStateService extends StateService {
  region$: Observable<Region>;

  constructor(private applicationSettingsFacade: ApplicationSettingsFacade) {
    super();
    this.region$ = this.applicationSettingsFacade.applicationSettings$.pipe(pluck('region'));
  }
}
