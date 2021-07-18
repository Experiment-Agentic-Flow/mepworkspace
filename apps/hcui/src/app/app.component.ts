import { Component, Renderer2, OnInit, HostListener, OnDestroy, Inject, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { Storage, AppState } from './+state/app.reducer';
import { filter, switchMapTo, mapTo, delay, distinct, takeWhile, withLatestFrom, map } from 'rxjs/operators';
import { NavigationEnd, Router, NavigationStart, NavigationCancel, NavigationError } from '@angular/router';
import { Observable, race, merge, of } from 'rxjs';
import { NavigationService } from './services/navigation.service';
import * as LogRocket from 'logrocket';
import { ProductSetupService } from './services/product-setup.service';
import { TranslocoService } from '@ngneat/transloco';
import { locale, loadMessages } from 'devextreme/localization';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { ApplicationSettingsFacade, ApplicationSettingsConfig, ApplicationSettingsConfigService } from '@hcworkspace/application-settings';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { DxLoadMessages } from './dx-load-message.model';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { TopBarElements } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  isMenuHidden = false;
  isLogoHidden = true;
  itemManager = false;
  isGainsightIconHidden = true;
  isSettingsCogHidden = true;
  showTopNav = false;
  showVerticalMenu = false;
  clickedInside = false;
  showBusy$: Observable<boolean>
  alive = true;
  menuItems$: Observable<{ text: string, link: string, dataTest: string }[]>;
  userName: string;
  userEmail: string;
  headerIcon$: Observable<string>;
  @Input() topBarElements: TopBarElements;
  isNewNavTopBar: boolean;
  routesWithNewNavTopBar = ['/customers'];

  constructor(
    private ipAddressFacade: IpAddressFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    public navigationService: NavigationService,
    private customerFacade: CustomerFacade,
    private productSetup: ProductSetupService,
    private translation: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private appSettingsFacade: ApplicationSettingsFacade,
    @Inject(ApplicationSettingsConfigService) private appSettingsConfig: ApplicationSettingsConfig,
    private aptrinsicService: AptrinsicService,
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
          this.isGainsightIconHidden = true;
          this.isSettingsCogHidden = true;
        } else {
          this.isLogoHidden = false;
          this.isGainsightIconHidden = false;
          this.isSettingsCogHidden = false;
        }
        //navEvent.url === '/customers' ? this.isNewNavTopBar = true : this.isNewNavTopBar = false;
        this.routesWithNewNavTopBar.includes(navEvent.url) ? this.isNewNavTopBar = true : this.isNewNavTopBar = false;
      });

    this.ipAddressFacade.loadIpAddress();

    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter(event => event instanceof NavigationStart),
        map((event: NavigationStart) => event),
        withLatestFrom(customerFacade.sku$)
      )
      .subscribe(([navEvent, sku]) => {
        this.itemManager = navEvent.url.startsWith('/mycontent');
        if (navEvent.url === '/customers' || navEvent.url === '/region' || navEvent.url === '/eula') {
          this.productSetup.setGenericPage();
        } else {
          const product = this.productSetup.getProduct(sku);
          this.productSetup.setFavicon(product);
        }
      });

    this.appSettingsFacade.companySettings$.pipe(
      filter(companySettings => companySettings != null && companySettings.region !== null),
      takeWhile(() => this.alive))
      .subscribe(companySettings => {
        const language = this.appSettingsConfig.regionLocales[companySettings.region] || 'en-US';
        locale(language);
        this.translocoLocaleService.setLocale(language);
      });

    /* Added this handler because appropriate lang .json file will be lazy loading.
      Sometimes eventhough we change language.
      Because of lazy loading it wont provide right result(when we use translate method from translocoService)
      This event trigger only once at first time loading. after that it will get from cache
    */
    this.translation.events$
      .pipe(
        filter(e => e.type === 'translationLoadSuccess' && e.payload.scope == null),
        takeWhile(() => this.alive)
      )
      .subscribe(() => {
        this.loadDxMessages();
      });

    this.menuItems$ = navigationService.menuItems$;
    this.isMenuHidden = this.hideMenu(this.router.url);
  }

  ngOnInit() {
    this.mepAuthenticateFacade.sessionToken$.pipe(
      takeWhile(() => this.alive),
      filter(token => token !== null),
      withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$)
    ).subscribe(([x, lr]) => {
      if (lr) {
        this.aptrinsicService.initializeGainsight();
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

    this.headerIcon$ = this.customerFacade.sku$.pipe(
      map(sku => {
        const product = this.productSetup.getProduct(sku);
        return this.productSetup.getHeaderIcon(product, this.isMenuHidden);
      })
    );
  }

  onCurrentRouteChanged(route) {
    this.isMenuHidden = this.hideMenu(route);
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
    return !(route === '/takeoff' || route === '/ticksheet' || route.startsWith('/estimate-takeoff') || route === '/graphical-takeoff');
  }

  loadDxMessages() {
    let dxLoadMessages = new DxLoadMessages(this.translation.getActiveLang());
    //For "Today" button text in dxDateBox control i am overriding with our transloco localization text
    dxLoadMessages.addMessage('dxCalendar-todayButtonText', this.translation.translate('calendar.today'));

    //In the Devextreme control some of button, label inner text wont provide to change text directly. For those devextreme provide custom test via load message
    //https://supportcenter.devexpress.com/Ticket/Details/T586314/cannot-translate-the-today-button-in-dxdatebox
    loadMessages(dxLoadMessages.messages);
  }
}
