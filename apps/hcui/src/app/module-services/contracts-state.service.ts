import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '@hcworkspace/hcui/contracts/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Region, DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class ContractsStateService extends StateService {
  region$: Observable<Region>;
  industry$: Observable<DiscriminatorIndustry>;

  constructor(appSettingsFacade: ApplicationSettingsFacade) {
    super();
    this.region$ = appSettingsFacade.region$;
    this.industry$ = appSettingsFacade.companyIndustry$;
  }
}
