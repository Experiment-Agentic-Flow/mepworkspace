import { Injectable } from '@angular/core';
import { MenuHomeConfig } from './menu-home-config';
import { MenuJobsConfig } from './menu-jobs-config';
import { menuType } from './menu-type';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(private menuHomeConfig: MenuHomeConfig, private menuJobsConfig: MenuJobsConfig,) { }

  getMenuOptions(viewType: string) {
    switch (viewType) {
      case menuType.home:
        return this.menuHomeConfig.menuOptions$;
      case menuType.jobs:
        return this.menuJobsConfig.menuOptions$;
    }
  }
}
