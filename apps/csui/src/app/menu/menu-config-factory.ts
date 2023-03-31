import { Injectable } from '@angular/core';

import { MenuHomeConfig } from './menu-home-config';
import { menuType } from './menu-type';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(private menuHomeConfig: MenuHomeConfig) { }

  getMenuOptions(viewType: string) {
    switch (viewType) {
      case menuType.home:
        return this.menuHomeConfig.menuOptions$;
    }
  }
}
