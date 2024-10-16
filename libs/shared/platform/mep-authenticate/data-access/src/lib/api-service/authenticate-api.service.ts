import { Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Store } from '@ngrx/store';
import { mepAuthenticateQuery } from '../+state/mep-authenticate.selectors';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';


/**
 * `AuthenticateApiService`
 * Implements the AuthenticateApi interface that provides access to authenticate related state and operations
 *
 */
@Injectable({
  providedIn: 'root',
})
export class AuthenticateApiService implements AuthenticateApi {

  constructor(private store: Store, private mepAuthenticateFacade: MepAuthenticateFacade ) { }
  userId$ = this.store.select(mepAuthenticateQuery.getUserId);
  accessToken$ = this.store.select(mepAuthenticateQuery.getAccessToken)
  userName$ = this.store.select(mepAuthenticateQuery.getUserName);
  hasIdToken$ = this.store.select(mepAuthenticateQuery.hasIdToken);

  deleteSession(){
    this.mepAuthenticateFacade.deleteSession();
  }
}
