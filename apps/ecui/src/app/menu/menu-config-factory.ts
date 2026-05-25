import { Injectable } from '@angular/core';
import { MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { Observable } from 'rxjs';
import { MenuHomeConfig } from './menu-home-config';
import { MenuSharedConfig } from './menu-shared-config';
import { menuType } from './menu-type';

@Injectable({ providedIn: 'root' })
export class MenuConfigFactory {
  constructor(
    private menuHomeConfig: MenuHomeConfig,
    private menuSharedConfig: MenuSharedConfig,
  ) {}

  getMenuOptions(viewType: string): Observable<MenuOptions> {
    switch (viewType) {
      case menuType.home:
        return this.menuHomeConfig.menuOptions$;
      case menuType.shared:
        return this.menuSharedConfig.menuOptions$;
      default:
        return this.menuHomeConfig.menuOptions$;
    }
  }
}
