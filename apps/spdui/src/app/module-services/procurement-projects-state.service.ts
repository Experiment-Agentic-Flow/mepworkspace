import { Injectable } from '@angular/core';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/spdui/projects/feature';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class ProcurementProjectsStateService extends StateService {
  applicationName = ''; // This seems to be used (based on history) for "publishing items for pricing", so not related with our app.

  license$: undefined; // Not used, needed only by the shared Project Resolver (which is not in use)
  userId$: Observable<string>;
  sessionToken$: Observable<SessionToken>;
  isPojectAddressVisible$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private readonly mepAuthenticateFacade: MepAuthenticateFacade,
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
    this.isPojectAddressVisible$ = this.licenseFacade.featureFlagData$.pipe(map((_) => environment.features.isPojectAddressVisible));
  }
}
