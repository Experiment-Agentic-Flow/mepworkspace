import { Observable, of } from 'rxjs';
import { filter, takeWhile } from 'rxjs/operators';
import { MenuConfigFactory } from './../menu/menu-config-factory';

import { MenuOptions } from './../menu/menu-options';
import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { Router, ActivationStart, ActivationEnd } from '@angular/router';
import { environment } from '../../environments/environment';
import { MenuType } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-left-navigation',
  templateUrl: './left-navigation.component.html',
  styleUrls: ['./left-navigation.component.scss'],
})
export class LeftNavigationComponent implements OnInit, OnDestroy {
  @Input('menuType') set menuType(value: MenuType) {
    this.currentMenuType = value;
    this.setMenuOptions();
  }
  @Input('activeMenu') set activeMenu(value: string) {
    this.activeMenuItem = value;
  }
  @Input() isSidebarExpanded: boolean;

  alive = true;
  currentMenuType: MenuType;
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
