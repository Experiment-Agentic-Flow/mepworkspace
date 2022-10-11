import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/login-orchestration/data-access';

@Injectable({ providedIn: 'root' })
export class LoginOrchestrationStateService extends StateService { //TODO why is this needed?
  customer$: Observable<any>;
  applicationSettings$: Observable<any>;

  license$:  Observable<any>;

  constructor() {
    super();
  }
}
