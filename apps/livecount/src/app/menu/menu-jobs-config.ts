import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuJobsConfig {
  constructor(
    private menuDefinition: MenuDefinition,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade
  ) {}

  public getMenuItems(): Observable<MenuOptions> {
    return combineLatest([
      this.mepAuthenticateFacade.hasIdToken$.pipe(take(1)),
      this.licenseFacade.featureFlagData$.pipe(take(1)),
    ]).pipe(
      map(([isStandaloneBrowserApp, featureFlagData]) => {
        const isProjectsFeatureEnabled = featureFlagData?.LC_TrimbleConnectProjects;
        const isOrganizeDrawingsFeatureEnabled = featureFlagData?.TruEst_LC_OrganizeDrawings;

        let menuTopItems: Menu[] = [];
        if (isStandaloneBrowserApp) {
          if (isProjectsFeatureEnabled) {
            menuTopItems = menuTopItems.concat(this.menuDefinition.projects(), this.menuDefinition.separator());
          }
          menuTopItems = menuTopItems.concat(this.menuDefinition.jobs(), this.menuDefinition.separator());

          if (isOrganizeDrawingsFeatureEnabled) {
            menuTopItems = menuTopItems.concat(this.menuDefinition.attachments(), this.menuDefinition.separator());
          }
        }
        
        menuTopItems = menuTopItems.concat(this.menuDefinition.drawings(), this.menuDefinition.graphicalTakeoff());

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
