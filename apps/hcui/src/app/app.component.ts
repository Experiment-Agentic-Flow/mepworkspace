import { AuthFacade } from '@hcworkspace/persist';
import { Component, Renderer2, OnInit, HostListener, OnDestroy, Inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter, switchMapTo, mapTo, delay, distinct, takeWhile, withLatestFrom, map, mergeMap } from 'rxjs/operators';
import { NavigationEnd, Router, NavigationStart, NavigationCancel, NavigationError, ActivatedRoute } from '@angular/router';
import { Observable, race, merge, of } from 'rxjs';
import { NavigationService } from './services/navigation.service';
import * as LogRocket from 'logrocket';
import { DOCUMENT } from '@angular/common';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  hideMenu = false;
  isLogoHidden = false;
  itemManager = false;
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
    public navigationService: NavigationService,
    @Inject(DOCUMENT) private document: HTMLDocument,
    private titleService: Title,
    private activatedRoute: ActivatedRoute
  ) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd),
        map(() => this.activatedRoute),
        map((route: any) => {
          while (route.firstChild) {
            route = route.firstChild;
          }
          return route;
        }),
        mergeMap((route) => route.data))
      .subscribe((event: any) => {
        this.showVerticalMenu = false;
        if (event && event.title) {
          this.isLogoHidden = true;
          this.titleService.setTitle(event['title']);
        } else {
          this.titleService.setTitle("TruEst");
          this.isLogoHidden = false;
        }
        this.setTheIconTab();
      });

    this.menuItems$ = navigationService.menuItems$;
    this.hideMenu = this.isMenuHidden(this.router.url);
  }

  ngOnInit() {
    this.authFacade.sessionToken$.pipe(
      takeWhile(() => this.alive),
      filter(token => token !== null),
      withLatestFrom(this.authFacade.isLogRocketEnabled$)
    ).subscribe(([x, lr]) => {
      if (lr) {
        this.userName = x.name;
        this.userEmail = x.email;

        LogRocket.init('nrtgow/truest', {
          network: {
            requestSanitizer: request => {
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

        LogRocket.identify(
          this.userName,
          { name: this.userName, email: this.userEmail }
        );
      }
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
    this.hideMenu = this.isMenuHidden(route);
    this.itemManager = route.startsWith('/itemmanager');
    this.showTopNav = (route === '/drawings' || route === '/picklist' || route === '/summary' ||
      route.startsWith('/closeout') || route.startsWith('/estimate-setup') || route === '/systems' || route === '/scheduleitems');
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

  isMenuHidden(route: string) {
    // Show menu only on takeoff and ticksheet pages
    return !(route === '/takeoff' || route === '/ticksheet');
  }

  setTheIconTab() {
    if(this.isLogoHidden) {
      this.document.getElementById('appIcon').setAttribute('href', './assets/favicons/trimbleFavicon.ico');
    } else {
      this.document.getElementById('appIcon').setAttribute('href', './assets/favicons/truestFavicon-32.png');
    }
  }
}
