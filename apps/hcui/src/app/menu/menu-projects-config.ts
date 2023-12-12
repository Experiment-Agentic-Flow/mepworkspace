import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MyContentMenuService } from '../services/my-content-menu.service';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';
import { AllEstimatesMenuService } from '../services/all-estimates-menu.service';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuProjectsConfig {
  menuOptions$: Observable<MenuOptions>;
  constructor(
    private menuDefinition: MenuDefinition,
    private projectsFacade: ProjectsFacade,
    private myDistributorsMenuService: MyDistributorsMenuService,
    private myContentMenuService: MyContentMenuService,
    private allEstimatesService: AllEstimatesMenuService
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
      this.allEstimatesService.allEstimatesManagement$,
      this.myDistributorsMenuService.distributorManagement$,
      this.myContentMenuService.myContentManagement$,
    ]).pipe(
      map(([estimates, attachments, allEstimates, distributorManagement, myContentManagement]) => {
        const menuTopItems: Menu[] = [].concat(allEstimates, projects, estimates, attachments);

        const menuBottomItems: Menu[] = [].concat(
          myContentManagement,
          distributorManagement,
          this.menuDefinition.contacts()
        );

        const menuOptions: MenuOptions = {
          menuTop: menuTopItems,
          menuBottom: menuBottomItems,
        };

        return menuOptions;
      })
    );
  }
}
