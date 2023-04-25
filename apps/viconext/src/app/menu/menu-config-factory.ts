import { Injectable } from '@angular/core';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable } from 'rxjs';
import { MenuHomeConfig } from './menu-home-config';
import { MenuJobsConfig } from './menu-jobs-config';
import { MenuProjectsConfig } from './menu-projects-config';
import { menuType } from './menu-type';

@Injectable({
  providedIn: 'root',
})
export class MenuConfigFactory {
  constructor(
    private menuHomeConfig: MenuHomeConfig,
    private menuJobsConfig: MenuJobsConfig,
    private menuProjectsConfig: MenuProjectsConfig
  ) {}

  getMenuOptions(viewType: string): Observable<MenuOptions> {
    switch (viewType) {
      case menuType.home:
        return this.menuHomeConfig.getMenuItems();
      case menuType.projects:
        return this.menuProjectsConfig.getMenuItems();
      case menuType.jobs:
        return this.menuJobsConfig.getMenuItems();
    }
  }
}
