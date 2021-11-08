import { Injectable } from '@angular/core';
import { HcuiMenuType } from '@hcworkspace/shared/navigation/model';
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
  ) {}

  getMenuOptions(viewType: HcuiMenuType) {
    switch (viewType) {
      case HcuiMenuType.Home:
        return this.menuHomeConfig.menuOptions$;
      case HcuiMenuType.Estimates:
        return this.menuEstimatesConfig.menuOptions$;
      case HcuiMenuType.Projects:
        return this.menuProjectsConfig.menuOptions$;
    }
  }
}
