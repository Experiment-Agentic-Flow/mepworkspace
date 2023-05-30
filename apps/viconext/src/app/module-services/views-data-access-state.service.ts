import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class ViewsDataAccessStateService {
  userId$: Observable<string>;
  userName$: Observable<string>;
  customerId$: Observable<string>;

  constructor(private mepAuthenticationFacade: MepAuthenticateFacade) {
    this.userId$ = this.mepAuthenticationFacade.userId$;
    this.userName$ = this.mepAuthenticationFacade.userName$;
    this.customerId$ = of('');
  }
}
