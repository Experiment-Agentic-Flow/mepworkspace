import { Injectable } from '@angular/core';
import { ProjectsStateService } from '@hcworkspace/shared/projects/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ProjectsDataAccessStateService extends ProjectsStateService {
  accessToken$: Observable<string>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade    
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
