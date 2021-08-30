import { MenuProjectsConfig } from './menu-projects-config';
import { Injectable } from '@angular/core';
import { MenuType } from '@hcworkspace/data-models/estimate-models';
import { MenuEstimatesConfig } from './menu-estimates-config';
import { MenuHomeConfig } from './menu-home-config';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(
    private menuEstimatesConfig: MenuEstimatesConfig,
    private menuHomeConfig: MenuHomeConfig,
    private menuProjectsConfig: MenuProjectsConfig
  ) {}

  getMenuOptions(viewType: MenuType) {
    switch (viewType) {
      case MenuType.Home:
        return this.menuHomeConfig.menuOptions$;
      case MenuType.Estimates:
        return this.menuEstimatesConfig.menuOptions$;
      case MenuType.Projects:
        return this.menuProjectsConfig.menuOptions$;
    }
  }
}
