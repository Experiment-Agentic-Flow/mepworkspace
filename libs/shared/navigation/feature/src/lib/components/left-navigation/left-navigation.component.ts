import { combineLatest } from 'rxjs';
import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { NavigationConfig, NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { Observable, of, Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';
@Component({
  selector: 'mep-left-navigation',
  templateUrl: './left-navigation.component.html',
  styleUrls: ['./left-navigation.component.scss'],
})
export class LeftNavigationComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  menuOptions$: Observable<MenuOptions>;

  constructor(
    private navigationFacade: NavigationFacade,
    @Inject(NavigationConfig) private navigationConfig: NavigationConfig,
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService
  ) {}

  ngOnInit(): void {
    combineLatest([this.navigationFacade.menuType$, this.navigationFacade.isMenuTypeLoaded$])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([menuType, isLoaded]) => isLoaded)
      )
      .subscribe(([menuType, isLoaded]) => {
        if (!isLoaded) return;
        this.setMenuOptions(menuType);
      });
  }

  setMenuOptions(menuType: HcuiMenuType) {
    if (menuType === undefined && this.navigationConfig.isDevelopment) {
      const menuOptions: MenuOptions = <any>{
        noMenuMessage:
          'The MenuType is not defined. Please set the MenuType property in app.routing.ts for the current route.',
      };

      this.menuOptions$ = of(menuOptions);
      console.error(menuOptions.noMenuMessage);
    } else {
      this.menuOptions$ = this.stateService.menuOptions$;
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
