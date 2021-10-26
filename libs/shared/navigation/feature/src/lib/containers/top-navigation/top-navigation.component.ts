import { Router } from '@angular/router';
import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { TopBarElements } from '@hcworkspace/shared/navigation/model';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-top-navigation',
  templateUrl: './top-navigation.component.html',
  styleUrls: ['./top-navigation.component.scss'],
})
export class TopNavigationComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  title$ = this.navigationFacade.title$;
  userName$: Observable<string>;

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

  constructor(
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService,
    private navigationFacade: NavigationFacade,
    private router: Router,
  ) {
    this.currentTopBarElements = this.defaultTopBarElements;
  }

  ngOnInit(): void {
    this.headerIcon = this.stateService.getHeaderIcon();

    this.navigationFacade.topbarElements$.pipe(takeUntil(this.unsubscribe$)).subscribe((topBarElements) => {
      this.currentTopBarElements = topBarElements ?? this.defaultTopBarElements;
    });

    this.navigationFacade.isSidebarExpanded$.pipe(takeUntil(this.unsubscribe$)).subscribe((isSidebarExpanded) => {
      this.isSidebarExpanded = isSidebarExpanded;
    });

    this.navigationFacade.homeRoute$.pipe(takeUntil(this.unsubscribe$)).subscribe((homeRoute) => {
      this.userHome = homeRoute;
    });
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
