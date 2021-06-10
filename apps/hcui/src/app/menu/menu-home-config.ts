import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuOptions } from './menu-options';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(private menuDefinition: MenuDefinition) {
    this.menuOptions$ = this.getMenuItems();
  }

  private getMenuItems() {
    let menuTopItems: Menu[] = [];
    menuTopItems.push(this.menuDefinition.estimates());

    let menuButtomItems: Menu[] = [];
    menuButtomItems.push(this.menuDefinition.myContent());
    menuButtomItems.push(this.menuDefinition.contacts());
    menuButtomItems.push(this.menuDefinition.sites());

    const menuOptions = new MenuOptions();
    menuOptions.menuTop = menuTopItems;
    menuOptions.menuBottom = menuButtomItems;

    return of(menuOptions);
  }
}
