import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
import { Observable, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { MenuConfigFactory } from './../menu/menu-config-factory';
import { MenuOptions } from './../menu/menu-options';

@Component({
  selector: 'mep-left-navigation',
  templateUrl: './left-navigation.component.html',
  styleUrls: ['./left-navigation.component.scss'],
})
export class LeftNavigationComponent implements OnInit, OnDestroy {
  @Input('menuType') set menuType(value: HcuiMenuType) {
    this.currentMenuType = value;
    this.setMenuOptions();
  }
  @Input('activeMenu') set activeMenu(value: string) {
    this.activeMenuItem = value;
  }
  @Input() isSidebarExpanded: boolean;

  alive = true;
  currentMenuType: HcuiMenuType;
  menuOptions$: Observable<MenuOptions>;
  activeMenuItem: string;

  constructor(private menuConfigFactory: MenuConfigFactory) {}

  ngOnDestroy() {
    this.alive = false;
  }

  ngOnInit(): void {
    this.setMenuOptions();
  }
  setMenuOptions() {
    if (this.currentMenuType === undefined && environment.type === 'dev') {
      const menuOptions = new MenuOptions();
      menuOptions.noMenuMessage =
        'The MenuType is not defined. Please set the MenuType property in app.routing.ts for the current route.';
      this.menuOptions$ = of(menuOptions);
      console.error(menuOptions.noMenuMessage);
    } else {
      this.menuOptions$ = this.menuConfigFactory.getMenuOptions(this.currentMenuType);
    }
  }
}
