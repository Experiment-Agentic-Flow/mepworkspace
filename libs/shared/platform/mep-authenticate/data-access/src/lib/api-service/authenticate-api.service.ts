import { Injectable } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Store } from '@ngrx/store';
import { mepAuthenticateQuery } from '../+state/mep-authenticate.selectors';


/**
 * `AuthenticateApiService`
 * Implements the AuthenticateApi interface that provides access to authenticate related state and operations
 *
 */
@Injectable({
  providedIn: 'root',
})
export class AuthenticateApiService extends AuthenticateApi {

  constructor(private store: Store) { super() }
  userId$ = this.store.select(mepAuthenticateQuery.getUserId);
}
