import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/sxui/orders/feature';
import { Injectable } from '@angular/core';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { map } from 'rxjs/operators';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class OrdersStateService extends StateService {
  selectedProject$: Observable<ProjectResponse>;
  isSendToERPEnabled$: Observable<boolean>;
  
  constructor(
    private projectsFacade: ProjectsFacade, 
    private licensefacade: LicenseFacade) {
    super();
    this.selectedProject$ = this.projectsFacade.selectedProject$;
    this.isSendToERPEnabled$= this.licensefacade.featureFlagData$.pipe(map((data) => data.SX_DEV_SendERP));
  }
}
