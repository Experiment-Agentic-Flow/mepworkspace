import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/estimating/drawing-scales/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { pluck } from 'rxjs/operators';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';

@Injectable({ providedIn: 'root' })
export class SharedScalesStateService extends StateService {
  region$: Observable<Region>;
  userId$: Observable<string>;

  constructor(applicationSettingsFacade: ApplicationSettingsFacade, mepAuthenticateFacade: MepAuthenticateFacade) {
    super();
    this.region$ = applicationSettingsFacade.applicationSettings$.pipe(pluck('region'));
    this.userId$ = mepAuthenticateFacade.userId$;
  }
}
