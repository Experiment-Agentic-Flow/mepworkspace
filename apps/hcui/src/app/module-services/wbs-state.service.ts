import { Injectable } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { Observable } from 'rxjs';
import { CompanySettings } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Injectable({ providedIn: 'root' })
export class WbsStateApiService extends WbsStateService {
  accessToken$: Observable<string>;
  companySettings$: Observable<CompanySettings>;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private appSettingsFacade: ApplicationSettingsFacade) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
    this.companySettings$ = this.appSettingsFacade.companySettings$;
  }
}
