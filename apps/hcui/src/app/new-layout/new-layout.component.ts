import { Component, Renderer2, OnInit, OnDestroy, Inject, Input } from '@angular/core';
import { Store } from '@ngrx/store';

import { filter, switchMapTo, mapTo, delay, distinct, takeWhile, withLatestFrom, map } from 'rxjs/operators';
import { NavigationEnd, Router, NavigationStart, NavigationCancel, NavigationError, ActivationStart, ActivatedRoute } from '@angular/router';
import { Observable, race, merge, of } from 'rxjs';

import * as LogRocket from 'logrocket';

import { TranslocoService } from '@ngneat/transloco';
import { locale, loadMessages } from 'devextreme/localization';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { ApplicationSettingsFacade, ApplicationSettingsConfig, ApplicationSettingsConfigService } from '@hcworkspace/application-settings';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { AptrinsicService } from '@hcworkspace/gainsight';

import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { AppState, Storage } from '../+state/app.reducer';
import { DxLoadMessages } from '../dx-load-message.model';
import { MenuType, TopBarElements } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-new-layout',
  templateUrl: './new-layout.component.html',
  styleUrls: ['./new-layout.component.scss']
})
export class NewLayoutComponent implements OnInit, OnDestroy {
  sidebarWidth = "229px";
  isSidebarExpanded = true;
  isSidebarShown = false;
  showBusy$: Observable<boolean>
  alive = true;
  userName: string;
  userEmail: string;
  isCollapseMenu = false;
  routesWithoutSidebar = ['/customers', '/eula/download', '/eula', '/region', '/companysettings', '/apiError'];
  isMarginTopShown: boolean;
  routesWithMarginTop = ['/drawings', '/systems'];
  menuType: MenuType;
  topBarElements: TopBarElements;
  activeMenu :string;

  constructor(
    private ipAddressFacade: IpAddressFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private translation: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private appSettingsFacade: ApplicationSettingsFacade,
    @Inject(ApplicationSettingsConfigService) private appSettingsConfig: ApplicationSettingsConfig,
    private aptrinsicService: AptrinsicService,
  ) {
    this.ipAddressFacade.loadIpAddress();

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

    this.router.events
      .pipe(
        takeWhile(() => this.alive),
        filter((event) => event instanceof NavigationEnd)
      )
      .subscribe((navEvent: NavigationEnd) => {
        this.isSidebarShown = !this.routesWithoutSidebar.includes(navEvent.url);
        this.isMarginTopShown = this.routesWithMarginTop.includes(navEvent.url);
        this.activeMenu = this.router.url.split('/').pop();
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

    this.router.events
    .pipe(
      filter((event) => event instanceof NavigationEnd),
      map(() => {
        let child = this.activatedRoute.firstChild;
        while (child) {
          if (child.firstChild) {
            child = child.firstChild;
          } else if (child.snapshot.data) {
            let topBarElements: Map<any, any>;
            let menuType: Map<any, any>;

            if (child.snapshot.data['topBarElements']) {
              topBarElements = child.snapshot.data['topBarElements'];
            }
            if (child.snapshot.data['menuType']) {
              menuType = child.snapshot.data['menuType'];
            }
            return { topBarElements, menuType };
          } else {
            return null;
          }
        }
        return null;
      })
    )
    .subscribe((data: any) => {
      this.topBarElements = data.topBarElements;
      this.menuType = data.menuType;
    });
  }

  ngOnDestroy() {
    this.alive = false;
  }

  hamburgerClickEventHandler() {
    if (this.isSidebarExpanded) {
      this.sidebarWidth = "56px";
    } else {
      this.sidebarWidth = "229px";
    }
    this.isSidebarExpanded = !this.isSidebarExpanded;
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
