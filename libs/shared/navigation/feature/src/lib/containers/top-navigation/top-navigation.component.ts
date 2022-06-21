import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TopBarElements } from '@hcworkspace/shared/navigation/model';
import { combineLatest, Observable, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-top-navigation',
  templateUrl: './top-navigation.component.html',
  styleUrls: ['./top-navigation.component.scss'],
})
export class TopNavigationComponent implements OnInit, OnDestroy {
  unsubscribe$ = new Subject<void>();

  currentTopBarElements: TopBarElements;
  headerIcon: string;
  isSidebarExpanded: boolean;
  userHome: string;
  defaultTopBarElements: TopBarElements = {
    isToggleAndTitleHidden: false,
    isApplicationIconInteractive: true,
    isGainsightHidden: false,
    isUserSettingsHidden: false,
  };
  isHeaderTextVisible$: Observable<boolean>;
  headerText$: Observable<string>;

  constructor(
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService,
    private navigationFacade: NavigationFacade,
    private router: Router
  ) {
    this.currentTopBarElements = this.defaultTopBarElements;
  }

  ngOnInit(): void {
    this.headerIcon = this.stateService.getHeaderIcon();

    combineLatest([this.navigationFacade.topbarElements$, this.navigationFacade.isTopbarElementsLoaded$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([topBarElements, isLoaded]) => isLoaded)
      )
      .subscribe(([topBarElements, isLoaded]) => {
        this.currentTopBarElements = topBarElements ?? this.defaultTopBarElements;
      });

    this.navigationFacade.isSidebarExpanded$.pipe(takeUntil(this.unsubscribe$)).subscribe((isSidebarExpanded) => {
      this.isSidebarExpanded = isSidebarExpanded;
    });

    this.navigationFacade.homeRoute$.pipe(takeUntil(this.unsubscribe$)).subscribe((homeRoute) => {
      this.userHome = homeRoute;
    });

    this.headerText$ = this.stateService.headerText$;
    this.isHeaderTextVisible$ = this.stateService.isHeaderTextVisible$;
  }

  toggleSidebar() {
    this.navigationFacade.setIsSidebarExpanded(!this.isSidebarExpanded);
  }

  goToHome() {
    this.router.navigate([this.userHome]);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
