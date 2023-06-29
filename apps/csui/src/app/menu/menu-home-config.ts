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
    let menuTopItems: Menu[] = [];
    menuTopItems.push(this.menuDefinition.companyHVAC());
    // menuTopItems.push(this.menuDefinition.projects());  // Enable when projects are added

    const menuBottomItems: Menu[] = [];

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuBottomItems,
    };

    this.menuOptions$ = of(menuOptions);
  }
}
