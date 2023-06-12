import { Injectable } from '@angular/core';
import { MepAuthenticateFacade, SessionToken } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { StateService } from '@hcworkspace/fmsconnect/feature';
import { Observable } from 'rxjs';
import { FmsconnectFacade } from '@hcworkspace/fmsconnect/data-access';
import { ExplorerConfig } from '@hcworkspace/fmsconnect/model';

@Injectable({
  providedIn: 'root',
})
export class FmsShellStateService extends StateService {
  explorerConfig$: Observable<ExplorerConfig>;
  sessionToken$: Observable<SessionToken>;
  constructor(
    private readonly mepAuthenticateFacade: MepAuthenticateFacade,
    private readonly fmsconnectFacade: FmsconnectFacade
  ) {
    super();
    this.sessionToken$ = this.mepAuthenticateFacade.sessionToken$;
    this.explorerConfig$ = this.fmsconnectFacade.selectExplorerConfig$;
  }
}
