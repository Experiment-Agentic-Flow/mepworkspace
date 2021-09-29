import { Injectable } from '@angular/core';
import { NO_PROJECT } from '@hcworkspace/hcui/estimates/feature';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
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
  constructor(private menuDefinition: MenuDefinition, private licenseFacade: LicenseFacade,  private projectsFacade: ProjectsFacade) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const attachmentsLink$ = combineLatest([this.licenseFacade.featureProjectAttachments$, this.projectsFacade.selectedProjectId$]).pipe(
      map(([featureProjectAttachments, selectedProjectId]) => {
        return featureProjectAttachments && !(selectedProjectId === NO_PROJECT) ? [this.menuDefinition.attachments()] : [];
      })
    );

    const projectsLink$ = this.licenseFacade.featureProjects$.pipe(
      map((featureProjects) => {
        return featureProjects ? [this.menuDefinition.projects(), this.menuDefinition.separator()] : [];
      })
    );

    const distributorManagement$ = this.licenseFacade.featureDistributorManagement$.pipe(
      map((featureDistributorManagement) => {
        return featureDistributorManagement ? [this.menuDefinition.myDistributors()] : [];
      })
    );

    this.menuOptions$ = combineLatest([projectsLink$, attachmentsLink$, distributorManagement$]).pipe(
      map(([projects, attachments, distributorManagement]) => {
        const menuTopItems: Menu[] = [].concat(projects, this.menuDefinition.estimates(), attachments);

        const menuButtomItems: Menu[] = [].concat(
          this.menuDefinition.myContent(),
          distributorManagement,
          this.menuDefinition.contacts()
        );

        const menuOptions = new MenuOptions();
        menuOptions.menuTop = menuTopItems;
        menuOptions.menuBottom = menuButtomItems;

        return menuOptions;
      })
    );
  }
}
