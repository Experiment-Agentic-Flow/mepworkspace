import { effect, Injectable, Signal } from '@angular/core';
import { Observable, of } from 'rxjs';
import { MenuDefinition } from '../menu/menu-definition';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { FeatureFlags } from '../app.constants';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { toSignal } from '@angular/core/rxjs-interop';

//TODO: remove this service when remove LC_AllJobsPage FF and add this.menuDefinition.allJobs() in menu configurations
@Injectable({ providedIn: 'root' })
export class AllJobsMenuService {
  allJobsMenu$: Observable<Menu[]>;
  private hasConnectLicense = toSignal(this.livecountConnectLicenseService.enableTrimbleConnectProjects$);
  private isStandaloneBrowserApp = toSignal(this.authenticateApi.hasIdToken$);
  private readonly hasAllJobsPageFF: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.LC_AllJobsPage);

  constructor(
    private menuDefinition: MenuDefinition,
    private featureFlagsApi: FeatureFlagsApi,
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    private authenticateApi: AuthenticateApi
  ) {
    effect(() => {
      this.allJobsMenu$ = of(
        this.hasAllJobsPageFF() && this.hasConnectLicense() && this.isStandaloneBrowserApp()
          ? [this.menuDefinition.allJobs()]
          : []
      );
    });
  }
}
