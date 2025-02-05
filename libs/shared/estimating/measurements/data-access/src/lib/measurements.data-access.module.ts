import { NgModule } from '@angular/core';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { MeasurementsApiService } from './api-services/measurements-api.service';

@NgModule({
  providers: [{ provide: MeasurementsApi, useExisting: MeasurementsApiService }],
})
export class MeasurementsDataAccessModule {}
