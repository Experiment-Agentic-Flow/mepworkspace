import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuProjectsConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(
    private menuDefinition: MenuDefinition,
    private projectsFacade: ProjectsFacade,
    private myDistributorsMenuService: MyDistributorsMenuService
  ) {
    this.getMenuItems();
  }

  private getMenuItems() {
    const attachmentsLink$ = this.projectsFacade.selectedProjectId$.pipe(
      map((selectedProjectId) => {
        return !(selectedProjectId === NO_PROJECT) ? [this.menuDefinition.attachments()] : [];
      })
    );

    const projects = [this.menuDefinition.projects(), this.menuDefinition.separator()];

    const estimatesLink$ = this.projectsFacade.selectedProjectId$.pipe(
      map((selectedProjectId) => {
        const estimatesMenu = this.menuDefinition.estimates();
        estimatesMenu.link = `/${selectedProjectId}${estimatesMenu.link}`;
        return [estimatesMenu];
      })
    );

    this.menuOptions$ = combineLatest([
      estimatesLink$,
      attachmentsLink$,
      this.myDistributorsMenuService.distributorManagement$,
    ]).pipe(
      map(([estimates, attachments, distributorManagement]) => {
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
