import { computed, Injectable } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { Observable } from 'rxjs';
import { MenuDefinition } from '../menu/menu-definition';
import { LivecountConnectLicenseService } from '../module-services/livecount-connect-license.service';

@Injectable({ providedIn: 'root' })
export class AllJobsMenuService {
  allJobsMenu$: Observable<Menu[]>;
  private hasConnectLicense = toSignal(this.livecountConnectLicenseService.enableTrimbleConnectProjects$);
  private isStandaloneBrowserApp = toSignal(this.authenticateApi.hasIdToken$);

  constructor(
    private menuDefinition: MenuDefinition,
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    private authenticateApi: AuthenticateApi
  ) {
    this.allJobsMenu$ = toObservable(
      computed(() => {
        const hasConnectLicense = this.hasConnectLicense();
        const isStandaloneBrowserApp = this.isStandaloneBrowserApp();
        return hasConnectLicense && isStandaloneBrowserApp ? [this.menuDefinition.allJobs()] : [];
      })
    );
  }
}
