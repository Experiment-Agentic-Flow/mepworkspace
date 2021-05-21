import { MenuOptions } from './menu-options';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class MenuEstimatesConfig {
  options: MenuOptions;
  constructor(private menuDefinition: MenuDefinition) {
    this.options = this.getMenuItems();
  }

  private getMenuItems() {
    let menuTopItems :Menu[] =[];

    menuTopItems.push(this.menuDefinition.estimates());
    menuTopItems.push(this.menuDefinition.drawings());
    menuTopItems.push(this.menuDefinition.takeoff());
    menuTopItems.push(this.menuDefinition.summary());
    menuTopItems.push(this.menuDefinition.closeout());

    let menuButtomItems :Menu[] =[];
    menuButtomItems.push(this.menuDefinition.myContent());
    menuButtomItems.push(this.menuDefinition.contacts());
    menuButtomItems.push(this.menuDefinition.sites());

    const menuOptions = new MenuOptions();
    menuOptions.menuTop = menuTopItems;
    menuOptions.menuButtom = menuButtomItems;
    return menuOptions;
  }
}
