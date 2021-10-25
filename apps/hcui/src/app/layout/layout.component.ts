import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import {
  ActivatedRoute,
  ActivationStart,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  Router,
} from '@angular/router';
import {
  ApplicationSettingsConfig,
  ApplicationSettingsConfigService,
  ApplicationSettingsFacade,
} from '@hcworkspace/application-settings';
import { AptrinsicService } from '@hcworkspace/gainsight';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType, TopBarElements } from '@hcworkspace/shared/navigation/model';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { Store } from '@ngrx/store';
import { loadMessages, locale } from 'devextreme/localization';
import * as LogRocket from 'logrocket';
import { combineLatest, merge, Observable, of, race, Subject } from 'rxjs';
import { delay, distinct, filter, map, mapTo, switchMapTo, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { AppState, Storage } from '../+state/app.reducer';
import { DxLoadMessages } from '../dx-load-message.model';

@Component({
  selector: 'mep-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  showBusy$: Observable<boolean>;

  currentMenuType: HcuiMenuType;
  topBarElements: TopBarElements;
  activeMenu: string;
  isSidebarShown: boolean;
  isSidebarExpanded = true;
  isCollapseMenu = false;
  title = '';
  sidebarWidth = '229px';

  userHome: string;
  userName: string;
  userEmail: string;
  defaultDataConfiguration = { topBarElements: undefined, menuType: undefined };

  constructor(
    private ipAddressFacade: IpAddressFacade,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private router: Router,
    private readonly renderer: Renderer2,
    private readonly store: Store<AppState>,
    private translation: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
    private appSettingsFacade: ApplicationSettingsFacade,
    @Inject(ApplicationSettingsConfigService) private appSettingsConfig: ApplicationSettingsConfig,
    private aptrinsicService: AptrinsicService,
    private estimatesFacade: EstimatesFacade,
    private licenseFacade: LicenseFacade,
    private projectsFacade: ProjectsFacade,
    private changeDetectorRef: ChangeDetectorRef,
    private activatedRoute: ActivatedRoute,
    private navigationFacade: NavigationFacade
  ) {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => {
          let child = this.activatedRoute.firstChild;
          while (child) {
            if (child.firstChild) {
              child = child.firstChild;
            } else if (child.snapshot.data) {
              const isSidebarShown = child.snapshot.data['isSidebarShown'];
              const topBarElements = child.snapshot.data['topBarElements'];
              const menuType = child.snapshot.data['menuType'];
              return { topBarElements, menuType, isSidebarShown };
            } else {
              return this.defaultDataConfiguration;
            }
          }
          return this.defaultDataConfiguration;
        })
      )
      .subscribe((data: any) => {
        this.navigationFacade.setMenuType(data?.menuType as HcuiMenuType);
        this.navigationFacade.setTopbarElements(data?.topBarElements);

        //default configuration/undefined means sidebar is shown
        this.navigationFacade.setIsSidebarShown(data?.isSidebarShown ?? true);

        // this.topBarElements = data?.topBarElements;
        // this.currentMenuType = data?.menuType;
        // this.menuType$.next(data?.menuType);
      });

    this.router.events.pipe(takeUntil(this.unsubscribe$)).subscribe((navEnd) => {
      if (navEnd instanceof NavigationEnd) {
        // //??????
        // this.isSidebarShown = !this.routesWithoutSidebar.some((route) => navEnd.url.includes(route));

        this.navigationFacade.setActiveMenu(this.router.url.split('/').pop());
      }
    });

    this.ipAddressFacade.loadIpAddress();

    this.appSettingsFacade.companySettings$
      .pipe(
        filter((companySettings) => companySettings != null && companySettings.region !== null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((companySettings) => {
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
        filter((e) => e.type === 'translationLoadSuccess' && e.payload.scope == null),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.loadDxMessages();
      });
  }

  ngOnInit() {
    this.licenseFacade.featureProjects$.pipe(take(1)).subscribe((featureProjects) => {
      this.userHome = featureProjects ? 'projects' : 'estimates';
    });

    this.mepAuthenticateFacade.sessionToken$
      .pipe(
        filter((token) => token !== null),
        withLatestFrom(this.mepAuthenticateFacade.isLogRocketEnabled$),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([x, lr]) => {
        if (lr) {
          this.aptrinsicService.initializeGainsight();
          this.userName = x.name;
          this.userEmail = x.email;

          LogRocket.init('nrtgow/truest', {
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

          LogRocket.identify(this.userName, { name: this.userName, email: this.userEmail });
        }
      });

    const routeStarted$ = this.router.events.pipe(filter((event) => event instanceof ActivationStart));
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

    this.renderer.listen('window', 'storage', (event) => {
      this.store.dispatch(new Storage(event.key));
    });

    combineLatest([
      this.estimatesFacade.selectedEstimate$,
      this.navigationFacade.menuType$,
      this.projectsFacade.selectedProject$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([selectedEstimate, menuType, selectedProject]) => {
        if (menuType === HcuiMenuType.Projects && selectedProject) {
          this.title = selectedProject.name;
        } else if (selectedEstimate && menuType === HcuiMenuType.Estimates) {
          this.title = selectedEstimate.name;
        } else {
          this.title = '';
        }

        this.changeDetectorRef.detectChanges();
      });

    this.navigationFacade.menuType$.pipe(takeUntil(this.unsubscribe$)).subscribe((menuType) => {
      this.currentMenuType = menuType;
    });

    this.navigationFacade.topbarElements$.pipe(takeUntil(this.unsubscribe$)).subscribe((topBarElements) => {
      this.topBarElements = topBarElements;
    });

    this.navigationFacade.isSidebarShown$.pipe(takeUntil(this.unsubscribe$)).subscribe((isSidebarShown) => {
      this.isSidebarShown = isSidebarShown;
    });

    this.navigationFacade.isSidebarExpanded$.pipe(takeUntil(this.unsubscribe$)).subscribe((isSidebarExpanded) => {
      this.isSidebarExpanded = isSidebarExpanded;
      this.setSideWidth();
    });
  }

  setSideWidth() {
    this.sidebarWidth = this.isSidebarExpanded ? '229px' : '56px';
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onHomeButtonClicked() {
    this.router.navigate([this.userHome]);
  }

  hamburgerClickEventHandler() {
    this.navigationFacade.setIsSidebarExpanded(!this.isSidebarExpanded);

    // if (this.isSidebarExpanded) {
    //   this.sidebarWidth = '56px';
    // } else {
    //   this.sidebarWidth = '229px';
    // }
    // this.isSidebarExpanded = !this.isSidebarExpanded;
  }

  loadDxMessages() {
    const dxLoadMessages = new DxLoadMessages(this.translation.getActiveLang());
    //For "Today" button text in dxDateBox control i am overriding with our transloco localization text
    dxLoadMessages.addMessage('dxCalendar-todayButtonText', this.translation.translate('calendar.today'));

    //In the Devextreme control some of button, label inner text wont provide to change text directly. For those devextreme provide custom test via load message
    //https://supportcenter.devexpress.com/Ticket/Details/T586314/cannot-translate-the-today-button-in-dxdatebox
    loadMessages(dxLoadMessages.messages);
  }
}
