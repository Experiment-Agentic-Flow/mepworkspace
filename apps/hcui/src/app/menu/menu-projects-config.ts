import { Injectable } from '@angular/core';
import { NO_PROJECT } from '@hcworkspace/hcui/estimates/feature';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Menu } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from './menu-definition';
import { MenuOptions } from './menu-options';

@Injectable({
  providedIn: 'root',
})
export class MenuProjectsConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(
    private menuDefinition: MenuDefinition,
    private licenseFacade: LicenseFacade,
    private projectsFacade: ProjectsFacade
  ) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const attachmentsLink$ = combineLatest([
      this.licenseFacade.featureProjectAttachments$,
      this.projectsFacade.selectedProjectId$,
    ]).pipe(
      map(([featureProjectAttachments, selectedProjectId]) => {
        return featureProjectAttachments && !(selectedProjectId === NO_PROJECT)
          ? [this.menuDefinition.attachments()]
          : [];
      })
    );

    const projectsLink$ = this.licenseFacade.featureProjects$.pipe(
      map((featureProjects) => {
        return featureProjects ? [this.menuDefinition.projects(), this.menuDefinition.separator()] : [];
      })
    );

    const estimatesLink$ = combineLatest([
      this.licenseFacade.featureProjects$,
      this.projectsFacade.selectedProjectId$,
    ]).pipe(
      map(([featureProjects, selectedProjectId]) => {
        const estimatesMenu = this.menuDefinition.estimates();
        if (featureProjects) {
          estimatesMenu.link += `/${selectedProjectId}`;
        }
        return [estimatesMenu];
      })
    );

    const distributorManagement$ = this.licenseFacade.featureDistributorManagement$.pipe(
      map((featureDistributorManagement) => {
        return featureDistributorManagement ? [this.menuDefinition.myDistributors()] : [];
      })
    );

    this.menuOptions$ = combineLatest([projectsLink$, estimatesLink$, attachmentsLink$, distributorManagement$]).pipe(
      map(([projects, estimates, attachments, distributorManagement]) => {
        const menuTopItems: Menu[] = [].concat(projects, estimates, attachments);

        const menuButtomItems: Menu[] = [].concat(
          this.menuDefinition.myContent(),
          distributorManagement,
          this.menuDefinition.contacts()
        );

        const menuOptions: MenuOptions = {
          menuTop: menuTopItems,
          menuBottom: menuButtomItems,
        };

        return menuOptions;
      })
    );
  }
}
