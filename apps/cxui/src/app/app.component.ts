import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import * as LogRocket from 'logrocket';
import { merge, Observable, of, race, Subject } from 'rxjs';
import { delay, distinct, filter, mapTo, switchMapTo, takeUntil, withLatestFrom } from 'rxjs/operators';



@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'ConstructionXchange';
  showBusy$: Observable<boolean>;
  sidebarWidth = '229px';
  isSidebarExpanded = true;
  isSidebarShown = true;
  private unsubscribe = new Subject();

  constructor(private mepAuthenticateFacade: MepAuthenticateFacade, private router: Router) {}

  ngOnInit(): void {
    const routeStarted$ = this.router.events.pipe(filter((event) => event instanceof NavigationStart));

    const routeFinished$ = this.router.events.pipe(
      filter(
        (event) =>
          event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError
      ),
      mapTo(false)
    );

    // start race for route to finish before 250ms, if it does not then busy will emit true. Route finished event will always cause an emission of false.
    const routeBusy$ = merge(race(of(true).pipe(delay(250)), routeFinished$), routeFinished$).pipe(distinct());
    this.showBusy$ = routeStarted$.pipe(switchMapTo(routeBusy$));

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
