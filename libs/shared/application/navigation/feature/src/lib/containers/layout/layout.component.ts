import { Component, OnInit, OnDestroy, Input, Inject } from '@angular/core';
import {
  ActivatedRoute,
  ActivationStart,
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  Router,
} from '@angular/router';
import { delay, distinct, filter, map, mapTo, switchMapTo, takeUntil } from 'rxjs/operators';
import { combineLatest, merge, Observable, of, race, Subject } from 'rxjs';

import { TranslocoService } from '@ngneat/transloco';
import { loadMessages } from 'devextreme/localization';

import { IpAddressFacade } from '@hcworkspace/shared/legacy/ipaddress';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';

import { DxLoadMessages } from '../../services/dx-load-message.model';
import { LocalizationFnsType } from '@hcworkspace/shared/legacy/util';

@Component({
  selector: 'mep-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
  standalone: false
})
export class LayoutComponent implements OnInit, OnDestroy {
  @Input() isActiveDevBreadcrumbs = false;
  @Input() isSideBarUpWards = false;
  private readonly unsubscribe$ = new Subject<void>();

  showBusy$: Observable<boolean>;

  activeMenu: string;
  isSidebarShown: boolean;
  isSidebarExpanded = true;
  isCollapseMenu = false;
  sidebarWidth = '229px';

  userHome: string;
  userName: string;
  userEmail: string;
  defaultDataConfiguration = { topBarElements: undefined, menuType: undefined };
  @Input() navSettingsIconsVisible = false;

  constructor(
    private ipAddressFacade: IpAddressFacade,
    private router: Router,
    private translation: TranslocoService,
    private activatedRoute: ActivatedRoute,
    private navigationFacade: NavigationFacade,
  ) {
    this.router.events
      .pipe(
        filter((event: any) => event instanceof NavigationEnd || event?.url?.includes("create-estimate")),
        map((event) => {
          let child = this.activatedRoute.firstChild;
          while (child) {
            if (child.firstChild) {
              child = child.firstChild;
            } else if (child.snapshot.data) {
              const isSidebarShown = child.snapshot.data['isSidebarShown'];
              const topBarElements = child.snapshot.data['topBarElements'];
              const menuType = child.snapshot.data['menuType'];
              const activeMenu = child.snapshot.data['menuItemIds'];
              const shouldChangeExpanded = child.snapshot.data['shouldChangeExpanded'];
              return { topBarElements, menuType, isSidebarShown, activeMenu, shouldChangeExpanded };
            } else {
              return this.defaultDataConfiguration;
            }
          }

          if (event.url.includes("create-estimate")) {
            const menuType = 'Projects';
            const activeMenu = ['menuEstimates'];

            return {...this.defaultDataConfiguration, menuType, activeMenu};
          }
          else{
            return this.defaultDataConfiguration;
          }

        })
      )
      .subscribe((data: any) => {
        this.navigationFacade.setMenuType(data?.menuType);
        this.navigationFacade.setTopbarElements(data?.topBarElements);
        this.navigationFacade.setActiveMenu(data?.activeMenu);
        this.navigationFacade.setShouldChangeExpanded(data?.shouldChangeExpanded);

        //default configuration/undefined means sidebar is shown and expanded
        this.navigationFacade.setIsSidebarShown(data?.isSidebarShown ?? true);
      });

    this.ipAddressFacade.loadIpAddress();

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

  localizationFns: LocalizationFnsType = { loadMessages };

  ngOnInit() {
    const routeStarted$ = this.router.events.pipe(filter((event) => event instanceof ActivationStart));
    const routeFinished$ = this.router.events.pipe(
      filter(
        (event) =>
          event instanceof NavigationEnd || event instanceof NavigationCancel || event instanceof NavigationError
      ),
      mapTo(false)
    );

    // start race for route to finish before 1 second, if it does not then busy will emit true. Route finished event will always cause an emission of false.
    const routeBusy$ = merge(race(of(true).pipe(delay(1000)), routeFinished$), routeFinished$).pipe(distinct());
    this.showBusy$ = routeStarted$.pipe(switchMapTo(routeBusy$));

    combineLatest([this.navigationFacade.isSidebarShown$, this.navigationFacade.isSidebarShownLoaded$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([isSidebarShown, isLoaded]) => isLoaded)
      )
      .subscribe(([isSidebarShown, isLoaded]) => {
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

  loadDxMessages() {
    const dxLoadMessages = new DxLoadMessages(this.translation.getActiveLang());
    //For "Today" button text in dxDateBox control i am overriding with our transloco localization text
    dxLoadMessages.addMessage('dxCalendar-todayButtonText', this.translation.translate('calendar.today'));

    //In the Devextreme control some of button, label inner text wont provide to change text directly. For those devextreme provide custom test via load message
    //https://supportcenter.devexpress.com/Ticket/Details/T586314/cannot-translate-the-today-button-in-dxdatebox
    this.localizationFns.loadMessages(dxLoadMessages.messages);
  }
}
