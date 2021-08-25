import { Injectable } from '@angular/core';
import { ProjectsStateService } from '@hcworkspace/hcui/projects/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProjectsStateApiService extends ProjectsStateService {
  accessToken$: Observable<string>;

  constructor(
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  }
}
