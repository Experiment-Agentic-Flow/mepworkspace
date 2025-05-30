import { take } from 'rxjs/operators';

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Injectable({
  providedIn: 'root'
})
export class UserResolverService  {
  resolve(): string | Observable<string> {
    return this.authenticateApi.userName$.pipe(take(1));
  }

  constructor(private authenticateApi: AuthenticateApi) { }
}
