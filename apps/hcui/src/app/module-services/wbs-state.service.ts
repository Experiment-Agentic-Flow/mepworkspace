import { Injectable } from '@angular/core';
import { WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { AuthFacade } from '@hcworkspace/persist';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WbsStateApiService extends WbsStateService {
  accessToken$: Observable<string>;
  constructor(private authFacade: AuthFacade) {
    super();
    this.accessToken$ = this.authFacade.token$;
  }
}
