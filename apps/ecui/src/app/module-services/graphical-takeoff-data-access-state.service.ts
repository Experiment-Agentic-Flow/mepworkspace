import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class LiveCountGraphicalTakeoffDataAccessStateService {
  userId$: Observable<string>;
  userName$: Observable<string>;

  constructor(private mepAuthenticationFacade: MepAuthenticateFacade) {
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
  }
}
