import { Injectable } from '@angular/core';

import { MenuHomeConfig } from './menu-home-config';
import { MenuProjectsConfig } from './menu-projects-config';
import { menuType } from './menu-type';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(private menuHomeConfig: MenuHomeConfig, private menuProjectsConfig: MenuProjectsConfig) { }

  getMenuOptions(viewType: string) {
    switch (viewType) {
      case menuType.home:
        return this.menuHomeConfig.menuOptions$;
      case menuType.projects:
        return this.menuProjectsConfig.menuOptions$;
    }
  }
}
