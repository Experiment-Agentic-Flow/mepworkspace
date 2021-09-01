import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu } from './menu';
import { MenuDefinition } from './menu-definition';
import { MenuOptions } from './menu-options';

@Injectable({
  providedIn: 'root',
})
export class MenuProjectsConfig {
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

    const projectsLink$ = this.licenseFacade.featureProjects$.pipe(
      map((featureProjects) => {
        return featureProjects ? [this.menuDefinition.projects(), this.menuDefinition.separator()] : [];
      })
    );

    this.menuOptions$ = combineLatest([projectsLink$, attachmentsLink$]).pipe(
      map(([projects, attachments]) => {
        const menuTopItems: Menu[] = [].concat(projects, this.menuDefinition.estimates(), attachments);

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
