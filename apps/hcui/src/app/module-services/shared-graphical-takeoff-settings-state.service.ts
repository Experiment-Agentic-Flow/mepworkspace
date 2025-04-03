import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffSettingsStateService extends StateService {
  enableAddersElevationFeature$: Observable<boolean>;

  constructor(private featureFlagsApi: FeatureFlagsApi) {
    super();
    const environmentFeatures = environment.features;
    this.enableAddersElevationFeature$ = this.featureFlagsApi.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation)
    );
  }
}
