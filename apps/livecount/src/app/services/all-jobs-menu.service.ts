import { Injectable } from '@angular/core';
import { Observable, take } from 'rxjs';
import { MenuDefinition } from '../menu/menu-definition';
import { Menu } from '@hcworkspace/shared/application/navigation/model';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { FeatureFlags } from '../app.constants';
import { map } from 'rxjs/operators';

//TODO: remove this service when remove LC_AllJobsPage FF and add this.menuDefinition.allJobs() in menu configurations 
@Injectable({ providedIn: 'root' })
export class AllJobsMenuService {
  allJobsMenu$: Observable<Menu[]>;

  constructor(private menuDefinition: MenuDefinition, private licenseApi: LicenseApi) {
    this.allJobsMenu$ = this.licenseApi.getFeatureFlagStatus(FeatureFlags.LC_AllJobsPage).pipe(
      take(1),
      map((hasAllJobsPageFF) => {
        return hasAllJobsPageFF ? [this.menuDefinition.allJobs()] : [];
      })
    );
  }
}
