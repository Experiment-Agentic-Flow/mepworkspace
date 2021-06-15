import { Injectable } from '@angular/core';
import { MenuType } from '@hcworkspace/data-models/estimate-models';
import { of } from 'rxjs';
import { MenuEstimatesConfig } from './menu-estimates-config';
import { MenuHomeConfig } from './menu-home-config';
import { MenuOptions } from './menu-options';


@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(private menuEstimatesConfig: MenuEstimatesConfig, private menuHomeConfig: MenuHomeConfig) {}

  getMenuOptions(viewType: MenuType) {
    switch (viewType) {
      case MenuType.Home:
        return this.menuHomeConfig.menuOptions$;
      case MenuType.Estimates:
        return this.menuEstimatesConfig.menuOptions$;
    }
  }
}
