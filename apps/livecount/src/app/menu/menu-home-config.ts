import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable, of } from 'rxjs';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  constructor(private menuDefinition: MenuDefinition) {}

  public getMenuItems() {
    const menuTopItems: Menu[] = [];
    menuTopItems.push(this.menuDefinition.jobs());
    const menuBottomItems: Menu[] = [];
    menuBottomItems.push(this.menuDefinition.settings());

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuBottomItems,
    };
    return of(menuOptions);
  }
}
