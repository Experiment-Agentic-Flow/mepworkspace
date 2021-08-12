import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuOptions } from './menu-options';

@Injectable({
  providedIn: 'root',
})
export class MenuHomeConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(private menuDefinition: MenuDefinition, private licenseFacade: LicenseFacade) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const attachmentsLink$ = this.licenseFacade.featureProjectAttachments$.pipe(
      map((featureProjectAttachments) => {
        return featureProjectAttachments ? [this.menuDefinition.attachments()] : [];
      })
    );

    this.menuOptions$ = attachmentsLink$.pipe(
      map((attachments) => {
        const menuTopItems: Menu[] = [].concat(this.menuDefinition.estimates(), attachments);

        const menuButtomItems: Menu[] = [];
        menuButtomItems.push(this.menuDefinition.myContent());
        menuButtomItems.push(this.menuDefinition.contacts());

        const menuOptions = new MenuOptions();
        menuOptions.menuTop = menuTopItems;
        menuOptions.menuBottom = menuButtomItems;

        return menuOptions;
      })
    );
  }
}
