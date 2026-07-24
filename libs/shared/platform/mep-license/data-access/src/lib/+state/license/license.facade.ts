import { Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Customer, TrimbleLicense } from '@hcworkspace/shared/platform/mep-license/model';
import { Logger } from '@hcworkspace/shared/utilities/logger';
import { Store } from '@ngrx/store';
import { firstValueFrom } from 'rxjs';
import { LicenseService } from '../../services/license.service';
import * as LicenseActions from './license.actions';
import * as fromLicense from './license.reducer';
import { licenseQuery } from './license.selectors';

@Injectable()
export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLicenseLoaded);
  licenseCheckedOut$ = this.store.select(licenseQuery.licenseCheckedOut);
  license$ = this.store.select(licenseQuery.getLicense);
  licenseAccountId$ = this.store.select(licenseQuery.getLicenseAccountId);

  private readonly isEmsV4 = toSignal(this.featureFlagsApi.isEmsV4$);

  constructor(
    private store: Store<fromLicense.LicensePartialState>,
    private licenseService: LicenseService,
    private featureFlagsApi: FeatureFlagsApi,
    private logger: Logger
  ) {}

  newCustomerSelection(customer: Customer) {
    this.store.dispatch(LicenseActions.newCustomerSelection({ customer }));
  }

  sameCustomerSelection() {
    this.store.dispatch(LicenseActions.sameCustomerSelection());
  }

  async getLicenseById(licenseId: string) {
    try {
      const trimbleLicense = await firstValueFrom(this.licenseService.getLicenseById(licenseId, this.isEmsV4()));
      return trimbleLicense;
    } catch (error) {
      this.logger.error(`Failed to get license by id ${licenseId}`, error);
      return null;
    }
  }

  setLicense(license: TrimbleLicense) {
    this.store.dispatch(LicenseActions.loadLicenseSuccess({ license }));
  }
}
