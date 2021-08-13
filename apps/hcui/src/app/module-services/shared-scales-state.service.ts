import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/scales/feature';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class SharedScalesStateService extends StateService {
  companySettings$: Observable<CompanySettings>;

  constructor(
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    this.companySettings$ = this.applicationSettingsFacade.companySettings$;
  }

}
