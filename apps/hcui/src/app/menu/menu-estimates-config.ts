import { Injectable, Signal } from '@angular/core';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { combineLatest, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MyContentMenuService } from '../services/my-content-menu.service';
import { MenuDefinition } from './menu-definition';
import { AllEstimatesMenuService } from '../services/all-estimates-menu.service';
import { WbsFacade, WbsStateService } from '@hcworkspace/hcui/wbs/data-access';
import { HcuiEstimate } from '@hcworkspace/hcui/estimates/model';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../hcui-flags';

@Injectable({
  providedIn: 'root',
})
export class MenuEstimatesConfig {
  menuOptions$: Observable<MenuOptions>;
  companyWbsList: { id: string, name: string }[];
  readonly hvacIndustryEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_HVAC);
  readonly designationsEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_Designations);

  constructor(
    private menuDefinition: MenuDefinition,
    private estimateFacade: EstimatesFacade,
    private drawingsFacade: DrawingsFacade,
    private projectsFacade: ProjectsFacade,
    private myContentMenuService: MyContentMenuService,
    private allEstimatesService: AllEstimatesMenuService,
    private wbsStateService: WbsStateService,
    private wbsFacade: WbsFacade,
    private featureFlagsApi: FeatureFlagsApi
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

    const menuTypes$ = (menuType: 'attachments' | 'estimates') =>
      this.projectsFacade.selectedProjectId$.pipe(
        map((selectedProjectId) => {
          switch (menuType) {
            case 'attachments':
              return [this.menuDefinition.attachments()];

            case 'estimates':
              const estimatesMenu = this.menuDefinition.estimates();
              estimatesMenu.link = `/${selectedProjectId}${estimatesMenu.link}`;

              return selectedProjectId === NO_PROJECT ? [] : [estimatesMenu];
          }
        })
      );

    const attachmentsLink$ = menuTypes$('attachments');

    const estimatesLink$ = menuTypes$('estimates');

    const projects = [this.menuDefinition.projects(), this.menuDefinition.separator()];

    const estimateWbsLink$ = combineLatest([
      this.estimateFacade.selectedEstimate$,
      this.wbsStateService.companySettings$,
    ]).pipe(
      map(
        ([
          estimate,
          companySettings
        ]) => {
          const entry = [];
          const companyCategories = this.wbsFacade.getCompanyCategoriesWithoutTier(
            companySettings.region,
            this.setAvailableIndustry(this.hvacIndustryEnabled())
          );
          companyCategories.subscribe((res) =>
            this.companyWbsList = res.map((category) => ({
              id: category.id,
              name: category.name
          })));

          const hcuiEstimate = estimate as HcuiEstimate;
          const isEstimateWithCompanyWbs =
            estimate &&
            hcuiEstimate.workBreakdownTreeList &&
            hcuiEstimate.workBreakdownTreeList.some((wbs) => this.companyWbsList.some((cWbs) => cWbs.id === wbs.id));
          if (!isEstimateWithCompanyWbs) {
            entry.push(this.menuDefinition.estimateWBS());
          }
          return entry;
        }
      )
    );

    this.menuOptions$ = combineLatest([
      estimatesLink$,
      drawingsLink$,
      takeOffLink$,
      closeoutLink$,
      attachmentsLink$,
      estimateWbsLink$,
      this.allEstimatesService.allEstimatesManagement$,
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
          myContentManagement
        ]) => {

          const menuTopItems: Menu[] = [].concat(
            allEstimates,
            projects,
            estimates,
            attachments,
            this.menuDefinition.separator(),
            estimateWBS,
            this.designationsEnabled() ? this.menuDefinition.designations(): [],
            drawings,
            takeoff,
            this.menuDefinition.summary(),
            closeout
          );

          const menuBottomItems: Menu[] = [].concat(
            myContentManagement,
            this.menuDefinition.myDistributors(),
            this.menuDefinition.contacts(),
            this.menuDefinition.settings()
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

  private setAvailableIndustry(hvacEnabled: boolean): DiscriminatorIndustry[] {
    // Electrical and Mechanical are always enabled
    const industries = [DiscriminatorIndustry.Electrical, DiscriminatorIndustry.Mechanical];
    if (hvacEnabled) {
      industries.push(DiscriminatorIndustry.HVAC);
    }
    return industries;
  }
}
