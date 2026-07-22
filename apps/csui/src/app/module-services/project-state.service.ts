import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/platform/projects/feature';
import { Observable, of } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProjectsStateService extends StateService {
  isProjectAddressVisible$: Observable<boolean>;

  license$: Observable<any>;
  userId$: Observable<string>;

  constructor(
    private readonly mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade
  ) {
    super();
    this.userId$ = this.mepAuthenticateFacade.userId$;
    this.license$ = this.licenseFacade.license$;
    this.isProjectAddressVisible$ = of(environment.features.isProjectAddressVisible);
  }
}
