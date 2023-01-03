import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable, of } from 'rxjs';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(private menuDefinition: MenuDefinition) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const menuTopItems: Menu[] = [];
    menuTopItems.push(this.menuDefinition.projects());
    menuTopItems.push(this.menuDefinition.myOrders());

    menuTopItems.push(this.menuDefinition.contractorManagement());

    const menuBottomItems: Menu[] = [];
    menuBottomItems.push(this.menuDefinition.myDistributors());

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuBottomItems,
    };

    this.menuOptions$ = of(menuOptions);
  }
}
