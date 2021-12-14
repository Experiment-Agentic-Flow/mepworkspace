import { Injectable } from '@angular/core';

import { menuType } from '@hcworkspace/hcui/menu/model';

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

  getMenuOptions(viewType: string) {
    switch (viewType) {
      case menuType.home:
        return this.menuHomeConfig.menuOptions$;
      case menuType.estimates:
        return this.menuEstimatesConfig.menuOptions$;
      case menuType.projects:
        return this.menuProjectsConfig.menuOptions$;
    }
  }
}
