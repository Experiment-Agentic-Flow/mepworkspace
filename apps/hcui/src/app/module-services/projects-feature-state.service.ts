import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/projects/feature';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ProjectsFeatureStateService extends StateService {
  isTrialUser$: Observable<boolean>;
  accountId$: Observable<string>;

  constructor(
    private licenseFacade: LicenseFacade,
    private customerFacade: CustomerFacade
  ) {
    super();

    this.accountId$ = this.licenseFacade.license$.pipe(
      map(license => {
        return license.accountId;
      })
    );

    this.isTrialUser$ = this.customerFacade.sku$.pipe(
      map(sku => {
        return ['SOF-TRIMMET-BR-TRIAL', 'SOF-TRUEST-TRIAL'].includes(sku);
      })
    );
  }
}
