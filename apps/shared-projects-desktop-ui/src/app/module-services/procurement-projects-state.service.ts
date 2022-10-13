import { Injectable } from '@angular/core';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { StateService } from '@hcworkspace/shared-projects-desktop-ui/projects/feature';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProcurementProjectsStateService extends StateService {
  applicationName = environment.applicationName;

  license$: Observable<TrimbleLicense>;
  userId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;

  constructor(
    private licenseFacade: LicenseFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
  ) {
    super();

    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.uuid));
    this.sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
  }
}
