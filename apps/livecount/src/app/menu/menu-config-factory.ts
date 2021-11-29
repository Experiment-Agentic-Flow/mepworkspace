import { Injectable } from '@angular/core';
import { LiveCountMenuType } from '@hcworkspace/shared/navigation/model';
import { MenuHomeConfig } from './menu-home-config';
import { MenuJobsConfig } from './menu-jobs-config';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(private menuHomeConfig: MenuHomeConfig, private menuJobsConfig: MenuJobsConfig,) { }

  getMenuOptions(viewType: LiveCountMenuType) {
    switch (viewType) {
      case LiveCountMenuType.Home:
        return this.menuHomeConfig.menuOptions$;
      case LiveCountMenuType.Jobs:
        return this.menuJobsConfig.menuOptions$;
    }
  }
}
