import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { ProjectsStateService } from '@hcworkspace/shared/platform/projects/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectsDataAccessStateService extends ProjectsStateService {
  accessToken$: Observable<string>;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
