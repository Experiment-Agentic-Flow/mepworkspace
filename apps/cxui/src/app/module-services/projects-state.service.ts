import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { TrimbleLicense } from '@hcworkspace/shared/mep-license-v3/model';
import { StateService } from '@hcworkspace/cxui/procurement-projects/feature';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { MyDistributor } from '@hcworkspace/shared/content/distributor/management/model';
import { DistributorManagementFacade } from '@hcworkspace/shared/content/distributor/management/data-access';

@Injectable({
  providedIn: 'root',
})
export class ProjectsStateService extends StateService {
  license$: Observable<TrimbleLicense>;
  userId$: Observable<string>;
  myDistributors$: Observable<MyDistributor[]>;
  constructor(private licenseFacade: LicenseFacade, private distributorManagementFacade: DistributorManagementFacade) {
    super();

    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.Uuid));
    this.myDistributors$ = this.distributorManagementFacade.myDistributors$;
  }

  loadMyDistributors() {
    this.distributorManagementFacade.loadMyDistributors();
  }
}
