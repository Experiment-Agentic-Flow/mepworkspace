import { AuthFacade } from '@hcworkspace/persist';
import { Component, Renderer2, OnInit, HostListener, OnDestroy } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter, switchMapTo, mapTo, delay, distinct, takeWhile } from 'rxjs/operators';
import { NavigationEnd, Router, NavigationStart, NavigationCancel, NavigationError } from '@angular/router';
import { Observable, race, merge, of } from 'rxjs';
import { NavigationService } from './services/navigation.service';
import * as LogRocket from 'logrocket';


@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  hideMenu = false;
  showTopNav = false;
  showVerticalMenu = false;
  clickedInside = false;
  showBusy$: Observable<boolean>
  alive = true;
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  userName: string;
  userEmail: string;
  constructor(private authFacade: AuthFacade,
    private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    navigationService: NavigationService,
  ) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.showVerticalMenu = false;
      });

    this.menuItems$ = navigationService.menuItems$;
  }

  ngOnInit() {



    this.authFacade.sessionToken$.pipe(takeWhile(() => this.alive), filter(token => token !== null)).subscribe(x => {
        this.userName = x.name;
        this.userEmail = x.email;

        //devnote: can use this if we want to turn off for production
        //const browserWindow = window || {};
        //const env = browserWindow['__environment'] || {}

        //if (!env.production) {
        LogRocket.init('nrtgow/truest');
        //}

        LogRocket.identify(
          this.userName,
          { name: this.userName, email: this.userEmail }
          //devnote: logrocket textbook example commented out here
          // 'THE_USER_ID_IN_YOUR_APP', {
          // name: 'James Morrison',
          // email: 'jamesmorrison@example.com',
          // // Add your own custom user variables here, ie:
          // subscriptionType: 'pro'
          //}
        );
    });

    const routeStarted$ = this.router.events.pipe(
      filter(event => event instanceof NavigationStart)
    );
    const routeFinished$ = this.router.events.pipe(
      filter(event => (event instanceof NavigationEnd) || (event instanceof NavigationCancel) || (event instanceof NavigationError)),
      mapTo(false)
    );

    // start race for route to finish before 250ms, if it does not then busy will emit true. Route finished event will always cause an emission of false.
    const routeBusy$ = merge(race(of(true).pipe(delay(250)), routeFinished$), routeFinished$).pipe(distinct());
    this.showBusy$ = routeStarted$.pipe(switchMapTo(routeBusy$));

    this.renderer.listen('window', 'storage', event => {
      this.store.dispatch(new Storage(event.key));
    });
  }

  onCurrentRouteChanged(route) {
    this.hideMenu = !(route === '/takeoff' || route === '/ticksheet');
    this.showTopNav = (route === '/drawings' || route === '/picklist' || route === '/summary' || route.startsWith('/closeout'));
  }

  @HostListener("document:click", ["$event"])
  click(event) {
    if (!this.clickedInside) {
      this.showVerticalMenu = false;
    }
    this.clickedInside = false;
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
