import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { Observable, of } from 'rxjs';
import { Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuJobsConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(
    private menuDefinition: MenuDefinition,
  ) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const menuTopItems: Menu[] = [].concat(
      this.menuDefinition.jobs(),
      this.menuDefinition.separator(),
      this.menuDefinition.drawings(),
      this.menuDefinition.graphicalTakeoff(),
    );
    const menuBottomItems: Menu[] = [];
    menuBottomItems.push(this.menuDefinition.settings());

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuBottomItems,
    };
    this.menuOptions$ = of(menuOptions);
  }
}
