import { Injectable } from '@angular/core';
import { ConnectViewerStateService } from '@hcworkspace/livecount/connect-viewer/feature';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';

@Injectable({ providedIn: 'root' })
export class ConnectViewerFeatureStateService extends ConnectViewerStateService {
  accessToken$: Observable<string>;
  selectedProjectId$: Observable<string> = this.projectsFacade.selectedProjectId$;

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private projectsFacade: ProjectsFacade) {
    super();
    this.accessToken$ = this.mepAuthenticateFacade.token$;
  } 
}
