import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HideSystemsService } from '../services/hide-systems.service';
import { MyContentMenuService } from '../services/my-content-menu.service';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';
import { MenuDefinition } from './menu-definition';

@Injectable({
  providedIn: 'root',
})
export class MenuEstimatesConfig {
  hideSystems$: Observable<boolean>;
  menuOptions$: Observable<MenuOptions>;

  constructor(
    private menuDefinition: MenuDefinition,
    private estimateFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private hideSystemsService: HideSystemsService,
    private projectsFacade: ProjectsFacade,
    private myDistributorsMenuService: MyDistributorsMenuService,
    private myContentMenuService: MyContentMenuService
  ) {
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.getMenuItems();
  }

  private getMenuItems() {
    const drawingsLink$ = combineLatest([this.estimateFacade.selectedEstimate$]).pipe(
      map(([estimate]) => {
        const entry = [];

        const isEstimateNoPhysicalDrawings =
          estimate && estimate.physicalDrawings && estimate.physicalDrawings.length === 0;
        if (isEstimateNoPhysicalDrawings || estimate?.version === 2) {
          entry.push(this.menuDefinition.drawings());
        }
        return entry;
      })
    );

    const systemsLink$ = this.hideSystems$.pipe(
      map((hideSystems) => {
        return hideSystems ? [] : [this.menuDefinition.systems()];
      })
    );

    const takeOffLink$ = combineLatest([this.estimateFacade.selectedEstimate$, this.drawingsFacade.allDrawings$]).pipe(
      map(([selectedEstimate, drawings]) => {
        const showTicksheet =
          (selectedEstimate && selectedEstimate.physicalDrawings && selectedEstimate.physicalDrawings.length > 0) ||
          drawings.filter((x) => x.isDigitalDrawing).length === 0;
        if (selectedEstimate?.version !== 2) {
          return showTicksheet ? [this.menuDefinition.ticksheet()] : [this.menuDefinition.takeoff()];
        } else {
          const hasDigitalDrawing = drawings?.some((d) => d.isDigitalDrawing);
          return hasDigitalDrawing ? [this.menuDefinition.graphicalTakeoff()] : [this.menuDefinition.estimateTakeoff()];
        }
      })
    );

    const closeoutLink$ = this.estimateFacade.selectedEstimate$.pipe(
      map((selectedEstimate) => {
        if (selectedEstimate?.version !== 2) {
          return this.menuDefinition.oldCloseout();
        } else {
          return this.menuDefinition.closeout();
        }
      })
    );

    const attachmentsLink$ = this.projectsFacade.selectedProjectId$.pipe(
      map((selectedProjectId) => {
        return !(selectedProjectId === NO_PROJECT) ? [this.menuDefinition.attachments()] : [];
      })
    );

    const estimatesLink$ = this.projectsFacade.selectedProjectId$.pipe(
      map((selectedProjectId) => {
        const estimatesMenu = this.menuDefinition.estimates();
        estimatesMenu.link = `/${selectedProjectId}${estimatesMenu.link}`;
        return [estimatesMenu];
      })
    );

    const projects = [this.menuDefinition.projects(), this.menuDefinition.separator()];

    this.menuOptions$ = combineLatest([
      estimatesLink$,
      drawingsLink$,
      systemsLink$,
      takeOffLink$,
      closeoutLink$,
      attachmentsLink$,
      this.myDistributorsMenuService.distributorManagement$,
      this.myContentMenuService.myContentManagement$,
    ]).pipe(
      map(
        ([
          estimates,
          drawings,
          systems,
          takeoff,
          closeout,
          attachments,
          distributorManagement,
          myContentManagement,
        ]) => {
          const menuTopItems: Menu[] = [].concat(
            projects,
            estimates,
            attachments,
            this.menuDefinition.separator(),
            drawings,
            systems,
            takeoff,
            this.menuDefinition.summary(),
            closeout
          );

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
        }
      )
    );
  }
}
