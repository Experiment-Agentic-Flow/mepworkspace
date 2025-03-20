import { NgModule } from '@angular/core';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { MeasurementsEffects } from './+state/measurements.effects';
import { MEASUREMENTS_FEATURE_KEY, measurementsReducer } from './+state/measurements.reducer';
import { MeasurementsApiService } from './api-services/measurements-api.service';

@NgModule({
  imports: [
    StoreModule.forFeature(MEASUREMENTS_FEATURE_KEY, measurementsReducer),
    EffectsModule.forFeature([MeasurementsEffects]),
  ],
  providers: [{ provide: MeasurementsApi, useExisting: MeasurementsApiService }],
})
export class MeasurementsDataAccessModule {}
