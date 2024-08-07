import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { Injectable } from '@angular/core';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingContentProviderFavoriteListsFeatureStateService implements StateService {
  isUKLicense$: Observable<boolean>;

  constructor(private featureFlagsApi: FeatureFlagsApi) {
    this.isUKLicense$ = this.featureFlagsApi.isUkLicenseFlag$;
  }
}
