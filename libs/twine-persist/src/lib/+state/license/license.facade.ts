import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { LicenseState } from './license.reducer';
import { licenseQuery } from './license.selectors';
import { ActivateLicense, FeatureFlagSuccess } from './license.actions';
import { MepFeatureService } from '@hcworkspace/mepfeature';
import { FeatureToggleData, initialFeatureData } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})

export class LicenseFacade {
  loaded$ = this.store.select(licenseQuery.getLoaded);
  license$ = this.store.select(licenseQuery.license);
  customerClaimAcquired$ = this.store.select(licenseQuery.customerClaimAcquired);
  licenseActive$ = this.store.select(licenseQuery.licenseActive);
  activationComplete$ = this.store.select(licenseQuery.activationComplete);
  featureFlagsAcquired$ = this.store.select(licenseQuery.featureFlagsAcquired);
  featureFlagData$ = this.store.select(licenseQuery.featureFlagData);

  constructor(private store: Store<{ license: LicenseState }>, mepFeatureService: MepFeatureService) {

    mepFeatureService.mepFeatureFlags$.pipe().subscribe(data => {
      if (data) {
        const featureData: FeatureToggleData = initialFeatureData;
        data.forEach(function (item) {
          featureData[item] = true;
        });
        this.store.dispatch(new FeatureFlagSuccess(featureData));
      }
    })
  }

  activate() {
    this.store.dispatch(new ActivateLicense());
  }
}
