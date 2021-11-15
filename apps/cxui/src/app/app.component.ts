import { Component, OnDestroy, OnInit } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import * as LogRocket from 'logrocket';
import { Subject } from 'rxjs';
import { filter, takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'ConstructionXchange';
  private unsubscribe = new Subject();

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade) {}

  ngOnInit(): void {
    //TODO: HON-11746: This should come from navigation mep-layout, configure it so that it gets the logrocket key from environment
    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        takeUntil(this.unsubscribe)
      )
      .subscribe(([sessionToken, isLogRocketEnabled]) => {
        if (isLogRocketEnabled) {
          LogRocket.init('nrtgow/construction-xchange', {
            network: {
              requestSanitizer: (incomingRequest) => {
                const request = <any>incomingRequest;

                if (request.url.toLowerCase().indexOf('aptrinsic') !== -1) {
                  // ignore the request response pair sent to gainsight
                  return null;
                }

                // otherwise log the request normally
                return incomingRequest;
              },
            },
          });

          LogRocket.identify(sessionToken.name, { name: sessionToken.name, email: sessionToken.email });
        }
      });
  }

  logout() {
    this.mepAuthenticateFacade.logout();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
