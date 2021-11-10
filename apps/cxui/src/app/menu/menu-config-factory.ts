import { Injectable } from '@angular/core';
import { CxuiMenuType } from '@hcworkspace/shared/navigation/model';

import { MenuHomeConfig } from './menu-home-config';


@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(

    private menuHomeConfig: MenuHomeConfig,

  ) {}

  getMenuOptions(viewType: CxuiMenuType) {
    switch (viewType) {
      case CxuiMenuType.Home:
        return this.menuHomeConfig.menuOptions$;

    }
  }
}
