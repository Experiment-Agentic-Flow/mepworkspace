import { Injectable } from '@angular/core';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { Menu, MenuOptions } from '@hcworkspace/shared/application/navigation/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Observable, combineLatest } from 'rxjs';
import { map, take } from 'rxjs/operators';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { MenuDefinition } from './menu-definition';
import { AllJobsMenuService } from '../services/all-jobs-menu.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class MenuJobsConfig {
  constructor(
    private estimatesFacade: EstimatesFacade,
    private featureFlagsApi: FeatureFlagsApi,
    private menuDefinition: MenuDefinition,
    private mepAuthenticateFacade: MepAuthenticateFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    private allJobsService: AllJobsMenuService
  ) {}

  public getMenuItems(): Observable<MenuOptions> {
    return combineLatest([
      this.mepAuthenticateFacade.hasIdToken$.pipe(take(1)),
      this.featureFlagsApi.featureFlagData$.pipe(take(1)),
      this.estimatesFacade.selectedEstimateId$.pipe(take(1)),
      this.livecountConnectLicenseService.enableTrimbleConnectProjects$.pipe(take(1)),
      this.allJobsService.allJobsMenu$.pipe(take(1)),
    ]).pipe(
      map(([isStandaloneBrowserApp, featureFlagData, selectedEstimateId, isProjectsFeatureEnabled, allJobsMenu]) => {
        const is3DQuantityTakeoffEnabled = featureFlagData?.LC_3dQuantityTakeoff;
        const menuTopItems: Menu[] = [];
        if (isStandaloneBrowserApp) {
          if (isProjectsFeatureEnabled) {
            menuTopItems.push(this.menuDefinition.projects(), this.menuDefinition.separator());
          }

          menuTopItems.push(this.menuDefinition.jobs());

          menuTopItems.unshift(...allJobsMenu);
        }

        if (isProjectsFeatureEnabled) {
          menuTopItems.push(this.menuDefinition.attachments());
        }

        if (selectedEstimateId) {
          if (menuTopItems.length > 0) {
            menuTopItems.push(this.menuDefinition.separator());
          }
          if (is3DQuantityTakeoffEnabled) {
            menuTopItems.push(this.menuDefinition.models());
            menuTopItems.push(this.menuDefinition.drawings());
            menuTopItems.push(this.menuDefinition.quantityTakeoff());
          } else {
            menuTopItems.push(this.menuDefinition.drawings());
            menuTopItems.push(this.menuDefinition.graphicalTakeoff());
          }
        }

        const menuBottomItems: Menu[] = [];
        menuBottomItems.push(this.menuDefinition.settings());

        const menuOptions: MenuOptions = {
          menuTop: menuTopItems,
          menuBottom: menuBottomItems,
        };

        return menuOptions;
      })
    );
  }
}
