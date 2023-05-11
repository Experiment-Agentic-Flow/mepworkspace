import { Injectable } from '@angular/core';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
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
    const takeoffLink = [this.menuDefinition.takeoff()];
    this.menuOptions$ = combineLatest([takeoffLink]).pipe(
      map(([takeoff]) => {
        const menuTopItems: Menu[] = [].concat(takeoff);
        const menuButtomItems: Menu[] = [];

        const menuOptions: MenuOptions = {
          menuTop: menuTopItems,
          menuBottom: menuButtomItems,
        };

        return menuOptions;
      })
    );
  }
}
