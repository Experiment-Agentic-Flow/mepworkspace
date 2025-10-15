import { Injectable, Signal } from '@angular/core';
import { ContentProvider } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Observable, of } from 'rxjs';
import { FeatureFlags } from '../../../../hvac-flags';

@Injectable({
  providedIn: 'root',
})
export class HVACContentProviderFactory {
  hvacContentProviders$: Observable<ContentProvider[]>;
  readonly isHvacFeatureEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(FeatureFlags.TruEst_HVAC);

  constructor(
    private featureFlagsApi: FeatureFlagsApi
  ) {
    this.hvacContentProviders$ = of([]);
  }
}
