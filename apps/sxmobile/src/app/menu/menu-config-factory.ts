import { Injectable } from '@angular/core';

import { MenuHomeConfig } from './menu-home-config';
import { menuType } from './menu-type';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(private readonly menuHomeConfig: MenuHomeConfig) { }

  getMenuOptions(viewType: string) {
    if (viewType === menuType.home) {
      return this.menuHomeConfig.menuOptions$;
    }
  }
}
