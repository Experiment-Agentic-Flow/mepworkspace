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
    menuTopItems.push(this.menuDefinition.jobManagement());
    menuTopItems.push(this.menuDefinition.contentTools());
    menuTopItems.push(this.menuDefinition.contentEnhancementRequest());

    const menuBottomItems: Menu[] = [];

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuBottomItems,
    };

    this.menuOptions$ = of(menuOptions);
  }
}
