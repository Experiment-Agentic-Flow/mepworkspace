import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { Region } from '@hcworkspace/shared/application-settings/model';
import { StateService } from '@hcworkspace/shared/estimating/symbol-points/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingSymbolPointsFeatureStateService extends StateService {
  region$: Observable<Region> = this.applicationSettingsFacade.region$;
  
  constructor(private applicationSettingsFacade: ApplicationSettingsFacade) {
    super();
  }
}
