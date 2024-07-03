import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';
import { RegionsIndustriesHelper } from '@hcworkspace/shared/estimating/utilities/regions-industries';

@Injectable({ providedIn: 'root' })
export class MyContentMenuService {
  myContentManagement$: Observable<Menu>;

  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private regionsIndustriesHelper: RegionsIndustriesHelper
  ) {
    this.myContentManagement$ = this.configureMyContentMenu();
  }

  private configureMyContentMenu(): Observable<Menu> {
    return this.licenseFacade.license$.pipe(
      withLatestFrom(this.applicationSettingsFacade.applicationSettings$),
      map(([license, applicationSettings]) => {
        const accessCraftTableEnabled =
          license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
          this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustries,
            applicationSettings.region,
            applicationSettings.selectedIndustries
          );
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
