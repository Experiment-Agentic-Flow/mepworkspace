import { Injectable } from '@angular/core';

import { Store } from '@ngrx/store';

import { FeaturePartialState } from './feature.reducer';
import { FeatureFlagSuccess } from './feature.actions';
import { MepFeatureService } from '@hcworkspace/ecui/mepfeature';
import { FeatureToggleData } from '../../feature/models/FeatureToggleData';
import { featureQuery } from './feature.selectors';

@Injectable()
export class FeatureFacade {
  featureFlagsAcquired$ = this.store.select(featureQuery.featureFlagsAcquired);
  featureFlagData$ = this.store.select(featureQuery.featureFlagData);

  constructor(private store: Store<FeaturePartialState>, mepFeatureService: MepFeatureService) {
    mepFeatureService.mepFeatureFlags$.pipe().subscribe(data => {
      if (data) {
        const featureData = new FeatureToggleData();
        data.forEach(function (item) {
          featureData[item] = true;
        });
        this.store.dispatch(new FeatureFlagSuccess(featureData));
      }
    })
  }
}
