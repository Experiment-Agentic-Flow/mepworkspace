import { Injectable } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { combineLatest, Observable } from 'rxjs';
import { map, withLatestFrom } from 'rxjs/operators';
import { MyContentMenuService } from '../services/my-content-menu.service';
import { MyDistributorsMenuService } from '../services/my-distributors-menu.service';
import { MenuDefinition } from './menu-definition';
import { AllEstimatesMenuService } from '../services/all-estimates-menu.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class MenuEstimatesConfig {
  menuOptions$: Observable<MenuOptions>;

  constructor(
    private menuDefinition: MenuDefinition,
    private estimateFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private projectsFacade: ProjectsFacade,
    private myDistributorsMenuService: MyDistributorsMenuService,
    private myContentMenuService: MyContentMenuService,
    private allEstimatesService: AllEstimatesMenuService,
    private license: LicenseFacade
  ) {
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

    const takeOffLink$ = this.drawingsFacade.allActiveDrawings$.pipe(
      map((drawings) => {
        const hasDigitalDrawing = drawings?.some((d) => d.isDigitalDrawing);
        return hasDigitalDrawing ? [this.menuDefinition.graphicalTakeoff()] : [this.menuDefinition.estimateTakeoff()];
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

    const menuTypes$ = (menuType: 'attachments' | 'estimates') => this.projectsFacade.selectedProjectId$.pipe(
      withLatestFrom(this.license.featureDevEstimatesLandingPage$),
      map(([selectedProjectId, isEstimatesLandingPageEnabled]) => {
        switch (menuType) {
          case 'attachments':
            if (isEstimatesLandingPageEnabled) {
              return [this.menuDefinition.attachments()];
            }

            return !(selectedProjectId === NO_PROJECT) ? [this.menuDefinition.attachments()] : [];
          case 'estimates':
            const estimatesMenu = this.menuDefinition.estimates();
            estimatesMenu.link = `/${selectedProjectId}${estimatesMenu.link}`;

            if (isEstimatesLandingPageEnabled) {
              return (selectedProjectId === NO_PROJECT) ? [] : [estimatesMenu];
            }

            return [estimatesMenu];
        }
      }));

    const attachmentsLink$ = menuTypes$('attachments');

    const estimatesLink$ = menuTypes$('estimates');

    const projects = [this.menuDefinition.projects(), this.menuDefinition.separator()];

    const estimateWbsLink$ = this.license.featureEstimateLevelWBS$.pipe(
      map((featureEstimateLevelWBS) => {
        const entry = [];
        if (featureEstimateLevelWBS) {
          entry.push(this.menuDefinition.estimateWBS());
        }
        return entry;
      })
    );

    this.menuOptions$ = combineLatest([
      estimatesLink$,
      drawingsLink$,
      takeOffLink$,
      closeoutLink$,
      attachmentsLink$,
      estimateWbsLink$,
      this.allEstimatesService.allEstimatesManagement$,
      this.myDistributorsMenuService.distributorManagement$,
      this.myContentMenuService.myContentManagement$,
    ]).pipe(
      map(
        ([
          estimates,
          drawings,
          takeoff,
          closeout,
          attachments,
          estimateWBS,
          allEstimates,
          distributorManagement,
          myContentManagement
        ]) => {
          const menuTopItems: Menu[] = [].concat(
              allEstimates,
              projects,
              estimates,
              attachments,
              this.menuDefinition.separator(),
              estimateWBS,
              drawings,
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
