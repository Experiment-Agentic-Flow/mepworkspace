import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { StateService } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/feature';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingContentProviderFavoriteListsFeatureStateService implements StateService {
  isUKLicense$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    this.isUKLicense$ = this.licenseFacade.isUkLicenseFlag$;
  }
}
