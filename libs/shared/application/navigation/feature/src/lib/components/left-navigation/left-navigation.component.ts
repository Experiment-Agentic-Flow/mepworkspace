import { Component, Inject, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { NavigationConfig, NavigationFacade } from '@hcworkspace/shared/application/navigation/data-access';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable, of, Subject } from 'rxjs';
import { map, takeUntil, withLatestFrom } from 'rxjs/operators';
import { NAVIGATION_STATE_SERVICE, StateService } from '../../application-services/state.service';
@Component({
  selector: 'mep-left-navigation',
  templateUrl: './left-navigation.component.html',
  styleUrls: ['./left-navigation.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LeftNavigationComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  @Input() isSideBarUpWards = false;
  menuOptions$: Observable<MenuOptions>;

  constructor(
    private navigationFacade: NavigationFacade,
    @Inject(NavigationConfig) private navigationConfig: NavigationConfig,
    @Inject(NAVIGATION_STATE_SERVICE) private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.navigationFacade.menuType$
      .pipe(withLatestFrom(this.navigationFacade.isMenuTypeLoaded$), takeUntil(this.unsubscribe$))
      .subscribe(([menuType, isLoaded]) => {
        if (isLoaded) {
          this.setMenuOptions(menuType);
        }
      });
  }

  setMenuOptions(menuType: string) {
    if (menuType === undefined && this.navigationConfig.isDevelopment) {
      const menuOptions: MenuOptions = <any>{
        noMenuMessage:
          'The MenuType is not defined. Please set the MenuType property in app.routing.ts for the current route.',
      };

      this.menuOptions$ = of(menuOptions);
    } else {
      this.menuOptions$ = this.stateService.menuOptions$;
    }

    this.reverseMenuItemsIfUpwards();
  }

  private reverseMenuItemsIfUpwards() {
    if (this.isSideBarUpWards) {
      this.menuOptions$ = this.menuOptions$.pipe(
        map((menuOptions) => {
          menuOptions.menuBottom = menuOptions.menuBottom.map((menu) => {
            menu.items = menu.items.reverse();
            return menu;
          });
          return menuOptions;
        })
      );
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
