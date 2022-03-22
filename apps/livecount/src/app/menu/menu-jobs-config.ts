import { Injectable } from '@angular/core';
import { Observable, of, Subject } from 'rxjs';
import { Menu, MenuOptions } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from './menu-definition';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { take, takeUntil } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class MenuJobsConfig {

 // readonly unsubscribe = new Subject();
  menuOptions$: Observable<MenuOptions>;
  constructor(private menuDefinition: MenuDefinition, private mepAuthenticateFacade: MepAuthenticateFacade) {
    this.getMenuItems();
  }

  private getMenuItems() {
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
    this.menuOptions$ = of(menuOptions);
  }
}
