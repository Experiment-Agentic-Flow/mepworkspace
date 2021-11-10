import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor() {
    this.getMenuItems();
  }

  private getMenuItems() {

    const menuTopItems: Menu[] = [];
    const menuButtomItems: Menu[] = [];

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuButtomItems,
    };

    this.menuOptions$ = of(menuOptions);
  }
}
