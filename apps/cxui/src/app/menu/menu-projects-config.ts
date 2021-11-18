import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { Observable, of } from 'rxjs';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuProjectsConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(private menuDefinition: MenuDefinition) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const menuTopItems: Menu[] = [];
    menuTopItems.push(this.menuDefinition.projects());
    const menuButtomItems: Menu[] = [];

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuButtomItems,
    };

    this.menuOptions$ = of(menuOptions);
  }
}
