import { Component, Inject, Input, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { TopBarElements } from '@hcworkspace/shared/application/navigation/model';
import { Observable, Subject, combineLatest, firstValueFrom } from 'rxjs';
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
  userHome: string;
  defaultTopBarElements: TopBarElements = {
    isToggleAndTitleHidden: false,
    isApplicationIconInteractive: true,
    isGainsightHidden: false,
    isUserSettingsHidden: false,
  };
  headerText$: Observable<string>;
  @Input() navSettingsIconsVisible = false;
  dataSource = [
    {
      id: 1,
      projectName: 'Westminster Building'
    },
    {
      id: 2,
      projectName: 'Children’s Hospital #223'
    },
  ];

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

    this.navigationFacade.homeRoute$.pipe(takeUntil(this.unsubscribe$)).subscribe((homeRoute) => {
      this.userHome = homeRoute;
    });

    this.headerText$ = this.stateService.headerText$;
  }

  async toggleSidebar() {
    const isSidebarExpanded = await firstValueFrom(this.navigationFacade.isSidebarExpanded$);

    this.navigationFacade.setIsSidebarExpanded(!isSidebarExpanded);
  }

  goToHome() {
    this.router.navigate([this.userHome]);
  }

  changeDropDownBoxValue(e) {
    console.log(e.value);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
