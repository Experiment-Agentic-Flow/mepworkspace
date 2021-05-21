import { MenuEstimatesConfig } from './menu-estimates-config';
import { MenuOptions } from './menu-options';
import { MenuType } from './menu-type';
import { MenuHomeConfig } from './menu-home-config';
import { Injectable } from '@angular/core';
@Injectable({
  providedIn: 'root'
})
export class MenuConfigFactory {
  constructor(private menuEstimatesConfig: MenuEstimatesConfig, private menuHomeConfig: MenuHomeConfig) {}

  getMenuOptions = (viewType: MenuType): MenuOptions => {
    switch (viewType) {
      case MenuType.Home:
        return this.menuHomeConfig.options;
      case MenuType.Estimates:
        return this.menuEstimatesConfig.options;
    }
  };
}
