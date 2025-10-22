import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/content/assembly-library/data-access';

@Injectable({ providedIn: 'root' })
export class MyContentMenuService {
  myContentManagement$: Observable<Menu>;

  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
  ) {
    this.myContentManagement$ = this.configureMyContentMenu();
  }

  private configureMyContentMenu(): Observable<Menu> {
    return this.licenseFacade.license$.pipe(
      map((license) => {
        const accessCraftTableEnabled = license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1;
        return this.configureMyContentItems(accessCraftTableEnabled);
      })
    );
  }

  private configureMyContentItems(
    accessCraftTableEnabled: boolean
  ): Menu {
    const myContentMenu = this.menuDefinition.myContent();

    if (!accessCraftTableEnabled) {
      this.removeMenuItemById(myContentMenu, this.menuDefinition.assemblies().id);
    }
    return myContentMenu;
  }

  private removeMenuItemById(menu: Menu, itemId: string): void {
    menu.items = menu.items.filter((item) => item.id !== itemId);
  }
}
