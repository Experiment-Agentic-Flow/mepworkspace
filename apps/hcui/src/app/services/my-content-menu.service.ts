import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from '../menu/menu-definition';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { AssembliesHelper, FEA_MEP_CRAFTTABLE } from '@hcworkspace/shared/estimating/custom-assemblies/data-access';

@Injectable({ providedIn: 'root' })
export class MyContentMenuService {
  myContentManagement$: Observable<Menu>;

  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private assembliesHelper: AssembliesHelper
  ) {
    this.myContentManagement$ = this.configureMyContentMenu();
  }

  private configureMyContentMenu(): Observable<Menu> {
    return this.licenseFacade.featureFlagData$.pipe(
      withLatestFrom(this.licenseFacade.license$, this.applicationSettingsFacade.applicationSettings$),
      map(([featureData, license, applicationSettings]) => {
        const accessCraftTableEnabled =
          featureData.TruEst_AccessCraftTable &&
          license.features.indexOf(FEA_MEP_CRAFTTABLE) > -1 &&
          this.assembliesHelper.checkIfSelectedRegionAndIndustriesAreSupported(
            environment.workbenchRegionsIndustriesConfig.regionsIndustries,
            applicationSettings.region,
            applicationSettings.selectedIndustries
          );
        return this.configureCraftableMenu(accessCraftTableEnabled);
      })
    );
  }

  private configureCraftableMenu(accessCraftTableEnabled: boolean): Menu {
    const myContentMenu = this.menuDefinition.myContent();
    if (!accessCraftTableEnabled) {
      myContentMenu.items = myContentMenu.items.filter((menu) => menu.id !== this.menuDefinition.assemblies().id);
    }
    return myContentMenu;
  }
}
