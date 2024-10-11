import { Injectable } from '@angular/core';
import { Observable, take } from 'rxjs';
import { MenuDefinition } from '../menu/menu-definition';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlags } from '../app.constants';
import { map, withLatestFrom } from 'rxjs/operators';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

//TODO: remove this service when remove LC_AllJobsPage FF and add this.menuDefinition.allJobs() in menu configurations 
@Injectable({ providedIn: 'root' })
export class AllJobsMenuService {
  allJobsMenu$: Observable<Menu[]>;

  constructor(
    private menuDefinition: MenuDefinition, 
    private featureFlagsApi: FeatureFlagsApi,
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    private authenticateApi: AuthenticateApi
  ) {
    this.allJobsMenu$ = this.featureFlagsApi.getFeatureFlagStatus(FeatureFlags.LC_AllJobsPage).pipe(
      withLatestFrom(
        this.livecountConnectLicenseService.enableTrimbleConnectProjects$.pipe(take(1)),
        this.authenticateApi.hasIdToken$.pipe(take(1))
      ),
      take(1),
      map(([hasAllJobsPageFF, hasConnectLicense, isStandaloneBrowserApp]) => {
        return hasAllJobsPageFF && hasConnectLicense && isStandaloneBrowserApp ? [this.menuDefinition.allJobs()] : [];
      })
    );
  }
}
