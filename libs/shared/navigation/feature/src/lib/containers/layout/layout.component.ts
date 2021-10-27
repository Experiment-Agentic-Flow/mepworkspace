import { Component, OnInit, Renderer2, OnDestroy } from '@angular/core';
import { ActivatedRoute, ActivationStart, NavigationCancel, NavigationEnd, NavigationError, Router } from '@angular/router';
import { delay, distinct, filter, map, mapTo, switchMapTo, takeUntil } from 'rxjs/operators';
import { merge, Observable, of, race, Subject } from 'rxjs';

import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { loadMessages } from 'devextreme/localization';

import { IpAddressFacade } from '@hcworkspace/ipaddress';
import { TopBarElements, HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';

import { DxLoadMessages } from '../../services/dx-load-message.model';

@Component({
  selector: 'mep-layout',
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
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
  sidebarWidth = '229px';

  userHome: string;
  userName: string;
  userEmail: string;
  defaultDataConfiguration = { topBarElements: undefined, menuType: undefined };

  constructor(
    private ipAddressFacade: IpAddressFacade,
    private router: Router,
    private readonly renderer: Renderer2,
    private translation: TranslocoService,
    private translocoLocaleService: TranslocoLocaleService,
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
      });

    this.router.events.pipe(takeUntil(this.unsubscribe$)).subscribe((navEnd) => {
      if (navEnd instanceof NavigationEnd) {
        this.navigationFacade.setActiveMenu(this.router.url.split('/').pop());
      }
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

  ngOnInit() {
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
