import { Injectable } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { AuthFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';

@Injectable({ providedIn: 'root' })
export class WbsStateApiService extends WbsStateService {
  accessToken$: Observable<string>;
  companySettings$: Observable<CompanySettings>;

  constructor(private authFacade: AuthFacade, private appSettingsFacade: ApplicationSettingsFacade) {
    super();
    this.accessToken$ = this.authFacade.token$;
    this.companySettings$ = this.appSettingsFacade.companySettings$;
  }
}
