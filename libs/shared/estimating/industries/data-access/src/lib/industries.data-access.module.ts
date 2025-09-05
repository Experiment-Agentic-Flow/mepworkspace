import { NgModule } from '@angular/core';
import { IndustriesApi } from '@hcworkspace/shared/estimating/industries/api';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { IndustriesApiService } from './api-services/industries-api.service';
import { TRANSLOCO_SCOPE, TranslocoModule } from '@jsverse/transloco';
import { featureScopeFactory } from './transloco.scope';

@NgModule({
  imports: [TranslocoModule],
  providers: [
    { provide: IndustriesApi, useExisting: IndustriesApiService },
    {
      provide: TRANSLOCO_SCOPE,
      useFactory: featureScopeFactory,
      multi: true,
    },
  ],
})
export class SharedEstimatesIndustriesDataAccessModule {}
