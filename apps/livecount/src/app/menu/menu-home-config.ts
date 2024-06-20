import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  constructor(
    private menuDefinition: MenuDefinition,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService  ) {}
  
  public getMenuItems() {
    return combineLatest([
      this.mepAuthenticateFacade.hasIdToken$.pipe(take(1)),
      this.livecountConnectLicenseService.enableTrimbleConnectProjects$.pipe(take(1)),
    ]).pipe(
      map(([isStandaloneBrowserApp, isProjectsFeatureEnabled]) => {

        const menuTopItems: Menu[] = [];

        if (isStandaloneBrowserApp) {//TODO: add FF check
          menuTopItems.push(this.menuDefinition.allJobs());          
        }

        if (isStandaloneBrowserApp && isProjectsFeatureEnabled) {
          menuTopItems.push(this.menuDefinition.projects());
          menuTopItems.push(this.menuDefinition.separator());
        }        

        const menuBottomItems: Menu[] = [];
        menuBottomItems.push(this.menuDefinition.settings());

        const menuOptions: MenuOptions = {
          menuTop: menuTopItems,
          menuBottom: menuBottomItems,
        };

        return menuOptions;
      })
    );
  }
}
