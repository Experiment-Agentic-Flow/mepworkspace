import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationFacade } from '@hcworkspace/shared/navigation/data-access';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { Observable, of, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from './../menu/menu-config-factory';
import { MenuOptions } from './../menu/menu-options';

@Component({
  selector: 'mep-left-navigation',
  templateUrl: './left-navigation.component.html',
  styleUrls: ['./left-navigation.component.scss'],
})
export class LeftNavigationComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  menuOptions$: Observable<MenuOptions>;

  constructor(private menuConfigFactory: MenuConfigFactory, private navigationFacade: NavigationFacade) {}

  ngOnInit(): void {
    this.navigationFacade.menuType$.pipe(takeUntil(this.unsubscribe$)).subscribe((menuType) => {
      this.setMenuOptions(menuType);
    });
  }

  setMenuOptions(menuType: HcuiMenuType) {
    if (menuType === undefined && environment.type === 'dev') {
      const menuOptions: MenuOptions = <any>{
        noMenuMessage:
          'The MenuType is not defined. Please set the MenuType property in app.routing.ts for the current route.',
      };

      this.menuOptions$ = of(menuOptions);
      console.error(menuOptions.noMenuMessage);
    } else {
      this.menuOptions$ = this.menuConfigFactory.getMenuOptions(menuType);
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
