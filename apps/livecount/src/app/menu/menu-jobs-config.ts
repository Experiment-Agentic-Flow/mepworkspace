import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable, of } from 'rxjs';
import { take } from 'rxjs/operators';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuJobsConfig  {
  private alive = true;

  constructor(
    private menuDefinition: MenuDefinition,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private licenseFacade: LicenseFacade
  ) {}

  public getMenuItems(): Observable<MenuOptions> {
    let isStandaloneBrowserApp = false;
    
    this.mepAuthenticateFacade.hasIdToken$.pipe(take(1)).subscribe((hasIdToken) => {
      isStandaloneBrowserApp = hasIdToken;
    });

    let isProjectsFeatureEnabled = false;
    this.licenseFacade.featureFlagData$.pipe(take(1)).subscribe((data) => {
      isProjectsFeatureEnabled = data.LC_TrimbleConnectProjects;
    });

    let menuTopItems: Menu[] = [];
    if (isStandaloneBrowserApp && isProjectsFeatureEnabled) {
      menuTopItems = menuTopItems.concat(this.menuDefinition.projects(), this.menuDefinition.separator());
    }
    if (isStandaloneBrowserApp) {
      menuTopItems = menuTopItems.concat(this.menuDefinition.jobs(), this.menuDefinition.separator());
    }
    menuTopItems = menuTopItems.concat(this.menuDefinition.drawings(), this.menuDefinition.graphicalTakeoff());

    const menuBottomItems: Menu[] = [];
    menuBottomItems.push(this.menuDefinition.settings());

    const menuOptions: MenuOptions = {
      menuTop: menuTopItems,
      menuBottom: menuBottomItems,
    };
    return of(menuOptions);
  }
}
