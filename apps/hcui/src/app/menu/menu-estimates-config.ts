import { Injectable } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { NO_PROJECT } from '@hcworkspace/hcui/estimates/feature';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HideSystemsService } from '../services/hide-systems.service';
import { Menu } from '@hcworkspace/shared/navigation/model';
import { MenuDefinition } from './menu-definition';
import { MenuOptions } from './menu-options';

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
    private licenseFacade: LicenseFacade,
    private hideSystemsService: HideSystemsService,
    private projectsFacade: ProjectsFacade
  ) {
    this.hideSystems$ = this.hideSystemsService.checkHideSystems();
    this.getMenuItems();
  }

  private getMenuItems() {
    const drawingsLink$ = combineLatest([
      this.estimateFacade.selectedEstimate$,
      this.licenseFacade.featureScheduleItems$,
    ]).pipe(
      map(([estimate, featureScheduleItems]) => {
        const entry = [];

        if (estimate && estimate.physicalDrawings && estimate.physicalDrawings.length === 0 && !featureScheduleItems) {
          entry.push(this.menuDefinition.drawings());
        }
        return entry;
      })
    );

    const systemsLink$ = combineLatest([this.licenseFacade.featureScheduleItems$, this.hideSystems$]).pipe(
      map(([featureScheduleItems, hideSystems]) => {
        return featureScheduleItems || hideSystems ? [] : [this.menuDefinition.systems()];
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

    this.menuOptions$ = combineLatest([
      projectsLink$,
      estimatesLink$,
      drawingsLink$,
      systemsLink$,
      takeOffLink$,
      closeoutLink$,
      attachmentsLink$,
      distributorManagement$,
    ]).pipe(
      map(([projects, estimates, drawings, systems, takeoff, closeout, attachments, distributorManagement]) => {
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
