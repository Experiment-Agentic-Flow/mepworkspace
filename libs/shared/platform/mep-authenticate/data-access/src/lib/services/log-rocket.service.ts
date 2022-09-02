import { Inject, Injectable } from '@angular/core';
import * as LogRocket from 'logrocket';
import { filter, withLatestFrom } from 'rxjs/operators';
import { MepAuthenticateFacade } from '../+state/mep-authenticate.facade';
import { MepAuthenticateDataAccessConfig } from '../config/mep-authenticate-data-access.config';

@Injectable({
  providedIn: 'root',
})
export class LogRocketService {
  public logRocketKey: string;

  constructor(
    @Inject(MepAuthenticateDataAccessConfig) private env: MepAuthenticateDataAccessConfig,
    private mepAuthenticateFacade: MepAuthenticateFacade
  ) {
    this.logRocketKey = env.logRocketKey;
  }

  initLogRocket() {
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$)
      )
      .subscribe(([x, lr]) => {
        if (lr) {
          const userName = x.name;
          const userEmail = x.email;

          LogRocket.init(this.logRocketKey, {
            network: {
              requestSanitizer: (request) => {
                const myreq = <any>request;

                if (myreq.url.toLowerCase().indexOf('aptrinsic') !== -1) {
                  // ignore the request response pair
                  return null;
                }

                // otherwise log the request normally
                return request;
              },
            },
          });

          LogRocket.identify(userName, { name: userName, email: userEmail });
        }
      });
  }
}
