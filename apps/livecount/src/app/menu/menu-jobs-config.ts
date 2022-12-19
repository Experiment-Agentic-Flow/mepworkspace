import { Injectable } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { MenuDefinition } from './menu-definition';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { take, takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class MenuJobsConfig {
  constructor(private menuDefinition: MenuDefinition, private mepAuthenticateFacade: MepAuthenticateFacade) {}

  public getMenuItems(): Observable<MenuOptions> {
    let isStandaloneBrowserApp = false;
    this.mepAuthenticateFacade.hasIdToken$.pipe(take(1)).subscribe((hasIdToken) => {
      isStandaloneBrowserApp = hasIdToken;
    });
    let menuTopItems: Menu[] = [];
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
