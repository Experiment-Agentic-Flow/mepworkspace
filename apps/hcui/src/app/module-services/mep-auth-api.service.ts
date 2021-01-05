import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MepAuthApi } from '@hcworkspace/mepauthenticate';
import { AuthFacade } from '@hcworkspace/persist';

@Injectable({ providedIn: 'root' })
export class MepAuthApiService extends MepAuthApi {
  validAuthentication$: Observable<boolean>;

  constructor(private authFacade: AuthFacade) {
    super();
    this.validAuthentication$ = this.authFacade.validAuthentication$;
  }

  login(code: string, productId: string) {
    this.authFacade.login(code, productId);
  }
}
