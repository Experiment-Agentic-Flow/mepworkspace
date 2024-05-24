import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies-new/data-access';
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
    return this.licenseFacade.featureFlagData$.pipe(
      withLatestFrom(this.licenseFacade.license$, this.applicationSettingsFacade.applicationSettings$),
      map(([featureData, license, applicationSettings]) => {
        const accessFavoriteNewUX = featureData.TruEst_DEV_FavouritesNewUX;
        const accessNewItemLibrary = featureData.TruEst_ItemLibraryNew;
        const accessCraftTableEnabled =
          license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
          this.regionsIndustriesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustries,
            applicationSettings.region,
            applicationSettings.selectedIndustries
          );
        const removeCompanyWBSMenuItem = !featureData.TruEst_DEV_NewCompanyWBSPage;
        return this.configureMyContentItems(accessCraftTableEnabled, accessFavoriteNewUX, accessNewItemLibrary, removeCompanyWBSMenuItem);
      })
    );
  }

  private configureMyContentItems(accessCraftTableEnabled: boolean, accessFavoriteNewUX: boolean, accessNewItemLibrary: boolean, removeCompanyWBSMenuItem: boolean): Menu {
    const myContentMenu = this.menuDefinition.myContent();

    if (!accessCraftTableEnabled) {
      this.removeMenuItemById(myContentMenu, this.menuDefinition.assemblies().id);
    }

    if (accessFavoriteNewUX) {
      this.replaceMenuItemById(myContentMenu, this.menuDefinition.favorites().id, this.menuDefinition.newFavorites());
    }

    if (accessNewItemLibrary) {
      this.replaceMenuItemById(myContentMenu, this.menuDefinition.itemLibrary().id, this.menuDefinition.newItemLibrary());
    }

    if (removeCompanyWBSMenuItem) {
      this.removeMenuItemById(myContentMenu, this.menuDefinition.companyWBS().id);
    }

    return myContentMenu;
  }

  private removeMenuItemById(menu: Menu, itemId: string): void {
    menu.items = menu.items.filter((item) => item.id !== itemId);
  }

  private replaceMenuItemById(menu: Menu, itemId: string, newItem: Menu): void {
    const index = menu.items.findIndex((item) => item.id === itemId);

    if (index !== -1) {
      menu.items[index] = newItem;
    }
  }
}
