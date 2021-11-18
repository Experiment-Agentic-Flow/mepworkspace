import { Injectable } from '@angular/core';
import { CxuiMenuType } from '@hcworkspace/shared/navigation/model';

import { MenuHomeConfig } from './menu-home-config';
import { MenuProjectsConfig } from './menu-projects-config';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(private menuHomeConfig: MenuHomeConfig, private menuProjectsConfig: MenuProjectsConfig) {}

  getMenuOptions(viewType: CxuiMenuType) {
    switch (viewType) {
      case CxuiMenuType.Home:
        return this.menuHomeConfig.menuOptions$;
      case CxuiMenuType.Projects:
        return this.menuProjectsConfig.menuOptions$;
    }
  }
}
