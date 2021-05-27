import { MenuEstimatesConfig } from './menu-estimates-config';
import { MenuOptions } from './menu-options';
import { MenuType } from './menu-type';
import { MenuHomeConfig } from './menu-home-config';
import { Injectable } from '@angular/core';
import { of } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class MenuConfigFactory {
  constructor(private menuEstimatesConfig: MenuEstimatesConfig, private menuHomeConfig: MenuHomeConfig) {}

  getMenuOptions(viewType: MenuType){
    switch (viewType) {
      case MenuType.Home:
        return this.menuHomeConfig.menuOptions$;
      case MenuType.Estimates:
        return this.menuEstimatesConfig.menuOptions$;
        default: {
          const menuOptions = new MenuOptions();
          return of(menuOptions);
        }
    }
  }

}
