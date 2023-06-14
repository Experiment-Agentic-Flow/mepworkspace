import { Injectable } from '@angular/core';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService as HcuiStateService } from '@hcworkspace/hcui/projects/feature';
import { HcuiProjectStatus } from '@hcworkspace/hcui/projects/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ProjectsFeatureStateService extends HcuiStateService {
  license$: Observable<any>;
  estimatesForProjectStatus$: Observable<HcuiProjectStatus>;
  hasEstimatesWithoutAProject$: Observable<boolean>;
  userId$: Observable<string>;
  isPojectAddressVisible$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private hcuiEstimatesFacade: HcuiEstimatesFacade) {
    super();

    this.estimatesForProjectStatus$ = this.hcuiEstimatesFacade.estimatesForProjectStatus$;
    this.hasEstimatesWithoutAProject$ = this.hcuiEstimatesFacade.hasEstimatesWithoutAProject$;
    this.license$ = this.licenseFacade.license$;
    this.userId$ = this.licenseFacade.license$.pipe(map((license) => license?.uuid));
    this.isPojectAddressVisible$ = this.licenseFacade.featureFlagData$.pipe(map((_) => environment.features.isPojectAddressVisible));
  }

  clearSelectedEstimate() {
    this.hcuiEstimatesFacade.clearSelectedEstimate();
  }
}
