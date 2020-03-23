import { AuthFacade, CustomerFacade } from '@hcworkspace/persist';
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
import { environment } from '../environments/environment';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  isMenuHidden = false;
  isLogoHidden = true;
  itemManager = false;
  showTopNav = false;
  showVerticalMenu = false;
  clickedInside = false;
  showBusy$: Observable<boolean>
  alive = true;
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  userName: string;
  userEmail: string;
  headerIcon$: Observable<string>;

  readonly truEst = 'TRUEST';
  readonly trimmet = 'TRIMMET';

  constructor(private authFacade: AuthFacade,
    private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    public navigationService: NavigationService,
    @Inject(DOCUMENT) private document: HTMLDocument,
    private titleService: Title,
    private customerFacade: CustomerFacade
  ) {
    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe((navEvent: NavigationEnd) => {
        this.showVerticalMenu = false;
        if (navEvent.url === '/customers' || navEvent.url === '/region' || navEvent.url === '/eula') {
          this.isLogoHidden = true;
        } else {
          this.isLogoHidden = false;
        }
      });

    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter(event => event instanceof NavigationStart),
        map(event => {
          const navEvent: NavigationStart = <any>event;
          return navEvent;
        }),
        withLatestFrom(customerFacade.sku$)
      )
      .subscribe(([navEvent, sku]) => {
        if (navEvent.url === '/customers' || navEvent.url === '/region' || navEvent.url === '/eula') {
          this.titleService.setTitle('Trimble');
          this.document.getElementById('appIcon').setAttribute('href', './assets/favicons/trimbleFavicon.png');
        } else {
          this.setTheIconTab(sku);
        }
      });

    this.menuItems$ = navigationService.menuItems$;
    this.isMenuHidden = this.hideMenu(this.router.url);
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

    this.headerIcon$ = this.getHeaderIcon();
  }

  onCurrentRouteChanged(route) {
    this.isMenuHidden = this.hideMenu(route);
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

  hideMenu(route: string) {
    // Show menu only on takeoff and ticksheet pages
    return !(route === '/takeoff' || route === '/ticksheet');
  }

  setTheIconTab(sku: string) {
    const product = this.getProduct(sku);
    if (product === this.truEst) {
      this.titleService.setTitle('TruEst');
      this.document.getElementById('appIcon').setAttribute('href', './assets/favicons/truestFavicon-32.png');
    }
    if (product === this.trimmet) {
      this.titleService.setTitle('Estimation');
      this.document.getElementById('appIcon').setAttribute('href', './assets/favicons/trimbleFavicon.png');
    }
  }

  getHeaderIcon(): Observable<string> {
    return this.customerFacade.sku$.pipe(
      map(sku => {
        const product = this.getProduct(sku);
        if (product === this.truEst) {
          return this.isMenuHidden ? '../assets/images/blueMidBkg_hrz.svg' : '../assets/images/blueMidBkg_logoOnly.svg';
        }
        return './assets/images/trimbleLogo.svg';
      })
    );
  }

  getProduct(sku: string) {
    let product = '';
    if(sku != null) {
      const allSku = environment.productSKUs.concat(environment.trialproductSKUs);
      const item = allSku.find(item => item.sku === sku);
      product = item ? item.product : '';
    }
    return product;
  }
}
