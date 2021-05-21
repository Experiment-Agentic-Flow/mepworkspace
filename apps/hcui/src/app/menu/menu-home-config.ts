import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuOptions } from './menu-options';

export class MenuHomeConfig {
  options: MenuOptions;
  constructor(private menuDefinition: MenuDefinition) {
    this.options = this.getMenuItems();
  }

  private getMenuItems() {
    let menuTopItems = Menu[2];
    menuTopItems.push(this.menuDefinition.estimates());
    menuTopItems.push(this.menuDefinition.contracts());

    let menuButtomItems = Menu[3];
    menuButtomItems.push(this.menuDefinition.myContent());
    menuButtomItems.push(this.menuDefinition.contacts());
    menuButtomItems.push(this.menuDefinition.sites());

    const menuOptions = new MenuOptions();
    menuOptions.menuTop = menuTopItems;
    menuOptions.menuButtom = menuButtomItems;

    return menuOptions;
  }
}
