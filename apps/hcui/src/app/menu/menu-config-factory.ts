import { Injectable } from '@angular/core';

import { MenuType } from '@hcworkspace/shared/navigation/model';

import { hcuiMenuType } from '@hcworkspace/hcui/menu/model';

import { MenuEstimatesConfig } from './menu-estimates-config';
import { MenuHomeConfig } from './menu-home-config';
import { MenuProjectsConfig } from './menu-projects-config';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(
    private menuEstimatesConfig: MenuEstimatesConfig,
    private menuHomeConfig: MenuHomeConfig,
    private menuProjectsConfig: MenuProjectsConfig
  ) { }

  getMenuOptions(viewType: MenuType) {
    switch (viewType) {
      case hcuiMenuType.home:
        return this.menuHomeConfig.menuOptions$;
      case hcuiMenuType.estimates:
        return this.menuEstimatesConfig.menuOptions$;
      case hcuiMenuType.projects:
        return this.menuProjectsConfig.menuOptions$;
    }
  }
}
