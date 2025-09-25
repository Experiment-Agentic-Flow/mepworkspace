import { Inject, Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import * as LogRocket from 'logrocket';
import { filter, withLatestFrom } from 'rxjs/operators';
import { LogRocketDataAccessConfig } from '../config/log-rocket-data-access.config';

@Injectable({
  providedIn: 'root',
})
export class LogRocketService {
  public logRocketKey: string;
  exclusions = ['aptrinsic', 'nr-data.net'];

  constructor(
    @Inject(LogRocketDataAccessConfig) private env: LogRocketDataAccessConfig,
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
          console.log('LogRocket enabled for user: ', userName);
          LogRocket.init(this.logRocketKey, {
            network: {
              requestSanitizer: (request) => this.requestSanitizer(request),
            },
            dom: {
              privateClassNameBlocklist: ['logRocket-hide'],
            },
          });

          LogRocket.identify(userName, { name: userName, email: userEmail });
        }
      });
  }

  requestSanitizer(request) {
    const myreq = <any>request;

    // check if the request url contains any of the excluded urls
    if (this.exclusions.some((exclusion) => myreq.url.toLowerCase().includes(exclusion))) {
      // ignore the request response pair
      return null;
    }
    // otherwise log the request normally
    return request;
  }

  track(eventName: string, properties?: Record<string, any>) {
    LogRocket.track(eventName, properties);
  }
}
