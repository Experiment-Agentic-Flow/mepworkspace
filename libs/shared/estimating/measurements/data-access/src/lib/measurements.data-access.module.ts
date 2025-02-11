import { NgModule } from '@angular/core';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { StoreModule } from '@ngrx/store';
import { MEASUREMENTS_FEATURE_KEY, measurementsReducer } from './+state/measurements.reducer';
import { MeasurementsApiService } from './api-services/measurements-api.service';

@NgModule({
  imports: [StoreModule.forFeature(MEASUREMENTS_FEATURE_KEY, measurementsReducer)],
  providers: [{ provide: MeasurementsApi, useExisting: MeasurementsApiService }],
})
export class MeasurementsDataAccessModule {}
